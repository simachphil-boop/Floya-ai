const { readdirSync, rmSync } = require('node:fs')
const { VelaUxBuilder, CompileMode } = require('aiot-toolkit')

async function build() {
  rmSync('dist', { recursive: true, force: true })
  const builder = new VelaUxBuilder()
  try {
    await builder.build(process.cwd(), { mode: CompileMode.DEVELOPMENT })
  } finally {
    await builder.dispose()
  }
  if (!readdirSync('dist', { throwIfNoEntry: false }).some(name => name.endsWith('.rpk'))) {
    throw new Error('Vela build did not produce an RPK')
  }
}

build().catch(error => {
  console.error(error)
  process.exitCode = 1
})
