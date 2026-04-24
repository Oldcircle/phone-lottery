#!/usr/bin/env node
/**
 * 把 dist/ 打成 zip，方便作为「解压即用」的 Windows 发布物
 * 使用系统自带的 zip 命令（macOS/Linux）或 PowerShell Compress-Archive（Windows）
 */
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const dist = resolve(root, 'dist')
const releaseDir = resolve(root, 'release')
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
const version = pkg.version || '0.0.0'

if (!existsSync(dist)) {
  console.error('dist/ 不存在，请先运行 pnpm build')
  process.exit(1)
}

if (!existsSync(releaseDir)) mkdirSync(releaseDir, { recursive: true })

const outName = `phone-lottery-${version}-static.zip`
const outPath = resolve(releaseDir, outName)
if (existsSync(outPath)) rmSync(outPath)

const isWin = process.platform === 'win32'
if (isWin) {
  execSync(
    `powershell -NoProfile -Command "Compress-Archive -Path '${dist}/*' -DestinationPath '${outPath}'"`,
    { stdio: 'inherit' },
  )
} else {
  execSync(`cd "${dist}" && zip -r "${outPath}" .`, { stdio: 'inherit', shell: '/bin/bash' })
}

console.log(`\n✅ 静态版打包完成: release/${outName}`)
console.log('   解压后双击 index.html 即可在浏览器中使用')
