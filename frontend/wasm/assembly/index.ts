/**
 * 复合材料力学计算 - WASM模块
 * 使用AssemblyScript实现，提供高性能计算
 */

// 材料属性常量
const RESIN_EM: f64 = 3.5;      // 树脂弹性模量 GPa
const RESIN_STRENGTH: f64 = 80.0; // 树脂拉伸强度 MPa

const CEMENT_EM: f64 = 20.0;     // 水泥弹性模量 GPa
const CEMENT_STRENGTH: f64 = 5.0; // 水泥拉伸强度 MPa

const CARBON_FIBER_EM: f64 = 230.0;     // 碳纤维弹性模量 GPa
const CARBON_FIBER_STRENGTH: f64 = 3500.0; // 碳纤维拉伸强度 MPa

const GLASS_FIBER_EM: f64 = 70.0;      // 玻璃纤维弹性模量 GPa
const GLASS_FIBER_STRENGTH: f64 = 2000.0; // 玻璃纤维拉伸强度 MPa

/**
 * 材料类型枚举
 */
export const MATRIX_RESIN: u8 = 0;
export const MATRIX_CEMENT: u8 = 1;
export const REINFORCEMENT_CARBON: u8 = 0;
export const REINFORCEMENT_GLASS: u8 = 1;

/**
 * 计算结果结构
 */
export class CalculationResult {
  elasticModulus: f64 = 0.0;
  tensileStrength: f64 = 0.0;
  matrixVolume: f64 = 0.0;
  reinforcementVolume: f64 = 0.0;
}

/**
 * 获取基体材料的弹性模量
 */
function getMatrixElasticModulus(matrixType: u8): f64 {
  switch (matrixType) {
    case MATRIX_RESIN: return RESIN_EM;
    case MATRIX_CEMENT: return CEMENT_EM;
    default: return RESIN_EM;
  }
}

/**
 * 获取基体材料的拉伸强度
 */
function getMatrixTensileStrength(matrixType: u8): f64 {
  switch (matrixType) {
    case MATRIX_RESIN: return RESIN_STRENGTH;
    case MATRIX_CEMENT: return CEMENT_STRENGTH;
    default: return RESIN_STRENGTH;
  }
}

/**
 * 获取增强体材料的弹性模量
 */
function getReinforcementElasticModulus(reinfType: u8): f64 {
  switch (reinfType) {
    case REINFORCEMENT_CARBON: return CARBON_FIBER_EM;
    case REINFORCEMENT_GLASS: return GLASS_FIBER_EM;
    default: return CARBON_FIBER_EM;
  }
}

/**
 * 获取增强体材料的拉伸强度
 */
function getReinforcementTensileStrength(reinfType: u8): f64 {
  switch (reinfType) {
    case REINFORCEMENT_CARBON: return CARBON_FIBER_STRENGTH;
    case REINFORCEMENT_GLASS: return GLASS_FIBER_STRENGTH;
    default: return CARBON_FIBER_STRENGTH;
  }
}

/**
 * 基于混合法则计算复合材料弹性模量
 * E_c = V_m * E_m + V_r * E_r
 */
function calculateElasticModulus(
  matrixEm: f64,
  reinforcementEm: f64,
  volumeRatio: f64
): f64 {
  const vReinf: f64 = volumeRatio / 100.0;
  const vMatrix: f64 = 1.0 - vReinf;
  return vMatrix * matrixEm + vReinf * reinforcementEm;
}

/**
 * 基于混合法则计算复合材料拉伸强度
 * σ_c = V_m * σ_m + V_r * σ_r
 */
function calculateTensileStrength(
  matrixStrength: f64,
  reinforcementStrength: f64,
  volumeRatio: f64
): f64 {
  const vReinf: f64 = volumeRatio / 100.0;
  const vMatrix: f64 = 1.0 - vReinf;
  return vMatrix * matrixStrength + vReinf * reinforcementStrength;
}

/**
 * 完整的复合材料性能计算
 * @param matrixType 基体材料类型
 * @param reinforcementType 增强体材料类型
 * @param volumeRatio 体积百分比 (0-100)
 * @returns CalculationResult 对象
 */
export function calculateComposite(
  matrixType: u8,
  reinforcementType: u8,
  volumeRatio: f64
): CalculationResult {
  const result = new CalculationResult();

  // 参数验证
  if (volumeRatio < 0.0 || volumeRatio > 100.0) {
    return result; // 返回默认值，由上层处理错误
  }

  // 获取材料属性
  const matrixEm = getMatrixElasticModulus(matrixType);
  const matrixStrength = getMatrixTensileStrength(matrixType);
  const reinfEm = getReinforcementElasticModulus(reinforcementType);
  const reinfStrength = getReinforcementTensileStrength(reinforcementType);

  // 计算
  result.elasticModulus = calculateElasticModulus(matrixEm, reinfEm, volumeRatio);
  result.tensileStrength = calculateTensileStrength(matrixStrength, reinfStrength, volumeRatio);
  result.matrixVolume = 100.0 - volumeRatio;
  result.reinforcementVolume = volumeRatio;

  return result;
}

/**
 * 简化的API - 直接返回弹性模量
 */
export function getElasticModulus(
  matrixType: u8,
  reinforcementType: u8,
  volumeRatio: f64
): f64 {
  const result = calculateComposite(matrixType, reinforcementType, volumeRatio);
  return result.elasticModulus;
}

/**
 * 简化的API - 直接返回拉伸强度
 */
export function getTensileStrength(
  matrixType: u8,
  reinforcementType: u8,
  volumeRatio: f64
): f64 {
  const result = calculateComposite(matrixType, reinforcementType, volumeRatio);
  return result.tensileStrength;
}

/**
 * 版本信息
 */
export function getVersion(): string {
  return "1.0.0";
}

/**
 * 模块初始化检查 - 用于验证WASM加载成功
 */
export function isReady(): bool {
  return true;
}
