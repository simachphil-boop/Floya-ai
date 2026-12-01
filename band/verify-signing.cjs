const assert = require('node:assert/strict')
const { X509Certificate, verify } = require('node:crypto')
const { readFileSync } = require('node:fs')

const [certificatePath, rpkPath] = process.argv.slice(2)
assert(certificatePath && rpkPath, 'Usage: node verify-signing.cjs <certificate.pem> <file.rpk>')
const certificate = new X509Certificate(readFileSync(certificatePath))
const rpk = readFileSync(rpkPath)

// Vela places its signing block just before the ZIP central directory.
const footer = rpk.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
assert(footer >= 0, 'ZIP footer missing')
const central = rpk.readUInt32LE(footer + 16)
assert.equal(rpk.toString('ascii', central - 16, central), 'RPK Sig Block 42')
const blockSize = rpk.readUInt32LE(central - 24)
const block = central - blockSize - 8
assert.equal(rpk.readUInt32LE(block), blockSize)
assert.equal(rpk.readUInt32LE(block + 16), 0x01000101, 'RPK package signature block missing')

const signedDataSize = rpk.readUInt32LE(block + 28)
const signedData = rpk.subarray(block + 32, block + 32 + signedDataSize)
const certs = 4 + signedData.readUInt32LE(0)
const certSize = signedData.readUInt32LE(certs + 4)
assert.deepEqual(signedData.subarray(certs + 8, certs + 8 + certSize), certificate.raw,
  'RPK certificate differs from expected Android certificate')

const signatures = block + 32 + signedDataSize + 4
assert.equal(rpk.readUInt32LE(signatures + 4), 0x0103, 'Unexpected RPK signature scheme')
const signatureSize = rpk.readUInt32LE(signatures + 8)
const signature = rpk.subarray(signatures + 12, signatures + 12 + signatureSize)
assert(verify('RSA-SHA256', signedData, certificate.publicKey, signature), 'Invalid RPK signature')
console.log('RPK signed with expected certificate ' + certificate.fingerprint256)
