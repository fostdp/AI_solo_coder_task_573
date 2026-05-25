"""
复合材料力学计算测试套件
"""
import pytest
from mechanics_calculator import calculate_composite_properties, MATERIAL_PROPERTIES


class TestCompositeProperties:
    """测试复合材料力学性能计算"""

    def test_glass_fiber_epoxy_standard_ratio(self):
        """测试1: 玻璃纤维/环氧树脂标准配比
        标准工业配比: 玻璃纤维体积分数约60%
        文献参考值范围: 拉伸强度 1000-1400 MPa
        """
        matrix = 'resin'
        reinforcement = 'glass_fiber'
        volume_ratio = 60

        result = calculate_composite_properties(matrix, reinforcement, volume_ratio)

        # 混合法则理论计算: 0.4 * 80 + 0.6 * 2000 = 32 + 1200 = 1232 MPa
        expected_strength = 1232.0
        tolerance_low = expected_strength * 0.90
        tolerance_high = expected_strength * 1.10

        print(f"\n玻璃纤维(60%) + 环氧树脂(40%) 测试结果:")
        print(f"  拉伸强度: {result['tensileStrength']} MPa")
        print(f"  弹性模量: {result['elasticModulus']} GPa")
        print(f"  理论值范围: {tolerance_low:.1f} - {tolerance_high:.1f} MPa")

        assert tolerance_low <= result['tensileStrength'] <= tolerance_high, \
            f"拉伸强度 {result['tensileStrength']} MPa 超出文献值±10%范围 ({tolerance_low:.1f} - {tolerance_high:.1f})"

        # 弹性模量验证
        expected_modulus = 0.4 * 3.5 + 0.6 * 70
        assert expected_modulus * 0.9 <= result['elasticModulus'] <= expected_modulus * 1.1

    def test_volume_ratio_bounds_validation(self):
        """测试2: 体积比边界条件验证
        断言体积比 >100% 时抛出异常
        """
        matrix = 'resin'
        reinforcement = 'carbon_fiber'

        # 测试超过100%的情况
        with pytest.raises(ValueError, match="Volume ratio must be between 0 and 100"):
            calculate_composite_properties(matrix, reinforcement, 110)

        with pytest.raises(ValueError, match="Volume ratio must be between 0 and 100"):
            calculate_composite_properties(matrix, reinforcement, 101)

        # 测试负数情况
        with pytest.raises(ValueError, match="Volume ratio must be between 0 and 100"):
            calculate_composite_properties(matrix, reinforcement, -1)

        # 边界值应该正常工作
        result_0 = calculate_composite_properties(matrix, reinforcement, 0)
        assert result_0['reinforcementVolume'] == 0.0

        result_100 = calculate_composite_properties(matrix, reinforcement, 100)
        assert result_100['matrixVolume'] == 0.0

        print("\n体积比边界测试通过:")
        print("  ✓ 110% 正确抛出异常")
        print("  ✓ 101% 正确抛出异常")
        print("  ✓ -1% 正确抛出异常")
        print("  ✓ 0% 正常工作")
        print("  ✓ 100% 正常工作")

    def test_all_material_combinations(self):
        """测试所有材料组合"""
        matrices = ['resin', 'cement']
        reinforcements = ['carbon_fiber', 'glass_fiber']
        volume_ratios = [0, 25, 50, 75, 100]

        print("\n所有材料组合测试:")
        for matrix in matrices:
            for reinforcement in reinforcements:
                for ratio in volume_ratios:
                    result = calculate_composite_properties(matrix, reinforcement, ratio)
                    assert result['tensileStrength'] > 0
                    assert result['elasticModulus'] > 0
                    print(f"  ✓ {matrix} + {reinforcement} ({ratio}%) OK")

    def test_carbon_fiber_high_strength(self):
        """测试碳纤维高强度特性"""
        result = calculate_composite_properties('resin', 'carbon_fiber', 60)

        # 碳纤维增强树脂应具有更高强度
        assert result['tensileStrength'] > 2000
        print(f"\n碳纤维60%强度: {result['tensileStrength']} MPa ✓")


if __name__ == '__main__':
    pytest.main([__file__, '-v', '-s'])
