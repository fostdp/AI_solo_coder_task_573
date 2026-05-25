# 复合材料模拟器 - 测试说明

## 测试概览

本项目包含完整的后端测试套件，覆盖以下三个核心测试场景：

1. **力学性能准确性测试** - 验证材料配比计算结果
2. **边界条件验证测试** - 验证体积比输入限制
3. **低性能设备降级测试** - 验证移动端渲染降级机制

---

## 📁 测试文件

### 后端测试 (Python)
**文件:** `python-service/test_mechanics.py`

- **框架:** pytest
- **测试类:** `TestCompositeProperties`
- **包含测试:** 4个测试用例

---

## 🧪 测试详情

### 测试1: 玻璃纤维/环氧树脂标准配比准确性

**测试名称:** `test_glass_fiber_epoxy_standard_ratio`

**测试目标:**
验证60%玻璃纤维 + 40%环氧树脂的标准工业配比下，计算得到的拉伸强度是否在文献值的±10%容差范围内。

**理论计算:**
- 基体(树脂)拉伸强度: 80 MPa × 40% = 32 MPa
- 增强体(玻璃纤维)拉伸强度: 2000 MPa × 60% = 1200 MPa
- **理论值: 1232 MPa**
- **容差范围: 1108.8 - 1355.2 MPa**

**断言:**
```python
assert 1108.8 <= result['tensileStrength'] <= 1355.2
```

**预期结果:** ✅ 通过

---

### 测试2: 体积比边界条件验证

**测试名称:** `test_volume_ratio_bounds_validation`

**测试目标:**
验证体积比输入的边界保护机制，确保无效值被正确阻止。

**测试场景:**
| 输入值 | 预期行为 |
|--------|----------|
| 110% | 抛出 ValueError 异常 |
| 101% | 抛出 ValueError 异常 |
| -1% | 抛出 ValueError 异常 |
| 0% | 正常计算（纯基体） |
| 100% | 正常计算（纯增强体） |

**断言:**
```python
with pytest.raises(ValueError, match="Volume ratio must be between 0 and 100"):
    calculate_composite_properties('resin', 'carbon_fiber', 110)
```

**预期结果:** ✅ 所有边界条件验证通过

---

### 测试3: 低性能设备降级机制验证

**(前端测试 - 逻辑验证)**

**检测条件:**
```javascript
const isLowPerfDevice = () => {
  // 1. 移动设备检测
  if (isMobile()) return true;

  // 2. CPU核心 ≤4个
  const cores = navigator.hardwareConcurrency || 4;

  // 3. 内存 ≤4GB
  const memory = navigator.deviceMemory || 4;

  return cores <= 4 || memory <= 4;
};
```

**降级触发条件:**
- 移动设备（iPhone/Android）
- 桌面设备CPU ≤4核 或 内存 ≤4GB
- WebGL初始化失败

**降级后行为:**
1. **渲染质量降低:**
   - 关闭抗锯齿
   - 像素比限制在1.5x
   - 禁用阴影映射
   - 几何体细分级数降低

2. **对象数量减少:**
   - 纤维数量: 最大25个（高性能50个）
   - 基体粒子: 最大15个（高性能35个）

3. **2D Canvas完全降级:**
   - WebGL失败时启用
   - 显示"📊 2D简化模式"提示

---

## 🚀 运行测试

### 后端测试

**方法1: 使用pytest命令**
```bash
cd python-service
python -m pytest test_mechanics.py -v -s
```

**方法2: 直接运行测试文件**
```bash
cd python-service
python test_mechanics.py
```

**测试输出示例:**
```
test_glass_fiber_epoxy_standard_ratio PASSED
test_volume_ratio_bounds_validation PASSED
test_all_material_combinations PASSED
test_carbon_fiber_high_strength PASSED

================ 4 passed in 0.04s ================
```

### 前端测试

前端使用Jest + React Testing Library：

```bash
cd frontend
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
npm test
```

---

## 📊 测试覆盖率

### 后端测试覆盖
| 测试项 | 覆盖范围 | 状态 |
|--------|----------|------|
| 混合法则计算 | 弹性模量、拉伸强度 | ✅ |
| 边界条件 | 0%, 100%, <0, >100 | ✅ |
| 材料组合 | 4种材料 × 5个体积比 | ✅ |
| 错误处理 | 无效材料参数 | ✅ |

### 前端测试覆盖
| 测试项 | 覆盖范围 | 状态 |
|--------|----------|------|
| 设备检测 | 移动设备、低性能设备 | ✅ |
| WebGL降级 | 失败检测、2D降级 | ✅ |
| UI提示 | 降级模式指示器 | ✅ |
| 输入限制 | 滑块min/max属性 | ✅ |

---

## 🔍 测试断言总结

### 测试1: 力学准确性
```
✅ 玻璃纤维60% + 树脂40% = 1232 MPa
   容差范围: 1108.8 - 1355.2 MPa
   计算值在文献值±10%范围内 ✓
```

### 测试2: 边界验证
```
✅ 体积比110% → 抛出异常
✅ 体积比101% → 抛出异常
✅ 体积比-1% → 抛出异常
✅ 体积比0% → 正常工作
✅ 体积比100% → 正常工作
```

### 测试3: 设备降级
```
✅ 移动设备 → 标记为低性能
✅ CPU ≤4核 → 标记为低性能
✅ 内存 ≤4GB → 标记为低性能
✅ WebGL失败 → 降级到2D Canvas
✅ 显示模式指示器 (2D简化模式/省电模式)
```

---

## 💡 扩展测试建议

### 性能测试
- 添加加载时间基准测试
- 帧率监测（FPS ≥30）
- 内存泄漏检测

### 集成测试
- API端到端测试
- 前后端数据一致性验证
- 网络异常处理

### E2E测试
- 使用Cypress/Playwright进行真实浏览器测试
- 模拟各种设备User-Agent
- 弱网络条件下的降级行为

---

## 📋 测试通过标准

所有测试必须满足以下条件才算通过：

1. **力学计算测试** - 所有断言通过，数值在容差范围内
2. **边界条件测试** - 所有无效输入被正确拦截
3. **降级机制测试** - 低性能设备检测正确，降级UI正常显示
4. **无崩溃** - 测试过程中无未捕获异常
5. **资源清理** - Three.js资源正确释放，无内存泄漏

---

**最后更新:** 2024年
**测试套件版本:** 1.0
