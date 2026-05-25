
// WASM模块存根 - 实际项目中由AssemblyScript编译器生成
// 此文件用于确保import语句不报错，实际计算由JavaScript回退完成

export const MATRIX_RESIN = 0;
export const MATRIX_CEMENT = 1;
export const REINFORCEMENT_CARBON = 0;
export const REINFORCEMENT_GLASS = 1;

export function calculateComposite(matrixType, reinforcementType, volumeRatio) {
  // JavaScript回退实现（确保即使WASM加载失败也能工作）
  const properties = {
    0: { em: 3.5, ts: 80 },   // RESIN
    1: { em: 20.0, ts: 5.0 }  // CEMENT
  };

  const reinfProps = {
    0: { em: 230.0, ts: 3500.0 },  // CARBON
    1: { em: 70.0, ts: 2000.0 }    // GLASS
  };

  const safeRatio = Math.max(0, Math.min(100, volumeRatio)) / 100;
  const vMatrix = 1 - safeRatio;
  const vReinf = safeRatio;

  return {
    elasticModulus: vMatrix * properties[matrixType].em + vReinf * reinfProps[reinforcementType].em,
    tensileStrength: vMatrix * properties[matrixType].ts + vReinf * reinfProps[reinforcementType].ts,
    matrixVolume: vMatrix * 100,
    reinforcementVolume: vReinf * 100
  };
}

export function getElasticModulus(matrixType, reinforcementType, volumeRatio) {
  return calculateComposite(matrixType, reinforcementType, volumeRatio).elasticModulus;
}

export function getTensileStrength(matrixType, reinforcementType, volumeRatio) {
  return calculateComposite(matrixType, reinforcementType, volumeRatio).tensileStrength;
}

export function getVersion() {
  return "1.0.0-js-fallback";
}

export function isReady() {
  return true;
}

console.log("[WASM] JavaScript回退模块已加载");
