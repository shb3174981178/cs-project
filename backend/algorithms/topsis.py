import numpy as np
import pandas as pd
from typing import List, Dict, Tuple, Optional

class TOPSIS:
    """
    TOPSIS (Technique for Order Preference by Similarity to an Ideal Solution)
    多准则决策算法实现
    """
    
    def __init__(self, criteria_weights: Optional[Dict[str, float]] = None):
        """
        初始化TOPSIS算法
        
        Args:
            criteria_weights: 准则权重字典，如{'price': 0.3, 'area': 0.2, ...}
        """
        self.criteria_weights = criteria_weights or {
            'price': 0.25,
            'area': 0.25,
            'floor': 0.2,
            'transportation': 0.2,
            'house_type': 0.1
        }
        
        # 定义准则类型：benefit(效益型，越大越好) 或 cost(成本型，越小越好)
        self.criteria_types = {
            'price': 'cost',           # 价格越低越好
            'area': 'benefit',         # 面积越大越好
            'floor': 'benefit',        # 楼层评分越高越好
            'transportation': 'benefit', # 交通评分越高越好
            'house_type': 'benefit'    # 房屋种类评分越高越好
        }
        
        # 标准化准则名称
        self.criteria_mapping = {
            'price': 'price_score',
            'area': 'area_score',
            'floor': 'floor_score',
            'transportation': 'transportation_score',
            'house_type': 'house_type_score'
        }
    
    def normalize_weights(self):
        """归一化权重，确保权重总和为1"""
        total_weight = sum(self.criteria_weights.values())
        if total_weight > 0:
            self.criteria_weights = {k: v/total_weight for k, v in self.criteria_weights.items()}
    
    def create_decision_matrix(self, houses_data: List[Dict]) -> Tuple[np.ndarray, List[str]]:
        """
        创建决策矩阵
        
        Args:
            houses_data: 房源数据列表
            
        Returns:
            decision_matrix: 决策矩阵
            criteria_names: 准则名称列表
        """
        criteria_names = list(self.criteria_weights.keys())
        n_houses = len(houses_data)
        n_criteria = len(criteria_names)
        
        decision_matrix = np.zeros((n_houses, n_criteria))
        
        for i, house in enumerate(houses_data):
            for j, criterion in enumerate(criteria_names):
                mapped_criterion = self.criteria_mapping[criterion]
                value = house.get(mapped_criterion, 0)
                decision_matrix[i, j] = value
        
        return decision_matrix, criteria_names
    
    def normalize_matrix(self, decision_matrix: np.ndarray) -> np.ndarray:
        """
        标准化决策矩阵（向量归一化）
        
        Args:
            decision_matrix: 原始决策矩阵
            
        Returns:
            normalized_matrix: 标准化后的矩阵
        """
        # 计算每个准则的平方和
        squared_sums = np.sum(decision_matrix ** 2, axis=0)
        
        # 避免除零错误
        squared_sums = np.where(squared_sums == 0, 1, squared_sums)
        
        # 向量归一化
        normalized_matrix = decision_matrix / np.sqrt(squared_sums)
        
        # 处理无穷大和NaN值
        normalized_matrix = np.where(np.isinf(normalized_matrix) | np.isnan(normalized_matrix), 0.0, normalized_matrix)
        
        return normalized_matrix
    
    def calculate_weighted_matrix(self, normalized_matrix: np.ndarray) -> np.ndarray:
        """
        计算加权标准化矩阵
        
        Args:
            normalized_matrix: 标准化后的矩阵
            
        Returns:
            weighted_matrix: 加权标准化矩阵
        """
        weights = np.array(list(self.criteria_weights.values()))
        weighted_matrix = normalized_matrix * weights
        
        return weighted_matrix
    
    def find_ideal_solutions(self, weighted_matrix: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        找到理想解和负理想解
        
        Args:
            weighted_matrix: 加权标准化矩阵
            
        Returns:
            ideal_best: 理想最优解
            ideal_worst: 理想最差解
        """
        ideal_best = np.zeros(weighted_matrix.shape[1])
        ideal_worst = np.zeros(weighted_matrix.shape[1])
        
        for j, criterion in enumerate(self.criteria_weights.keys()):
            criterion_type = self.criteria_types[criterion]
            
            if criterion_type == 'benefit':
                # 效益型：取最大值
                ideal_best[j] = np.max(weighted_matrix[:, j])
                ideal_worst[j] = np.min(weighted_matrix[:, j])
            else:
                # 成本型：取最小值
                ideal_best[j] = np.min(weighted_matrix[:, j])
                ideal_worst[j] = np.max(weighted_matrix[:, j])
        
        return ideal_best, ideal_worst
    
    def calculate_distances(self, weighted_matrix: np.ndarray, 
                           ideal_best: np.ndarray, 
                           ideal_worst: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        计算到理想解和负理想解的距离
        
        Args:
            weighted_matrix: 加权标准化矩阵
            ideal_best: 理想最优解
            ideal_worst: 理想最差解
            
        Returns:
            distance_to_best: 到理想最优解的距离
            distance_to_worst: 到理想最差解的距离
        """
        n_houses = weighted_matrix.shape[0]
        distance_to_best = np.zeros(n_houses)
        distance_to_worst = np.zeros(n_houses)
        
        for i in range(n_houses):
            # 欧几里得距离
            distance_to_best[i] = np.sqrt(np.sum((weighted_matrix[i, :] - ideal_best) ** 2))
            distance_to_worst[i] = np.sqrt(np.sum((weighted_matrix[i, :] - ideal_worst) ** 2))
            
            # 处理无穷大和NaN值
            if np.isinf(distance_to_best[i]) or np.isnan(distance_to_best[i]):
                distance_to_best[i] = 1e10
            if np.isinf(distance_to_worst[i]) or np.isnan(distance_to_worst[i]):
                distance_to_worst[i] = 1e10
            
            # 确保距离值在合理范围内
            distance_to_best[i] = np.clip(distance_to_best[i], 0.0, 1e10)
            distance_to_worst[i] = np.clip(distance_to_worst[i], 0.0, 1e10)
        
        return distance_to_best, distance_to_worst
    
    def calculate_relative_closeness(self, distance_to_best: np.ndarray, 
                                   distance_to_worst: np.ndarray) -> np.ndarray:
        """
        计算相对接近度
        
        Args:
            distance_to_best: 到理想最优解的距离
            distance_to_worst: 到理想最差解的距离
            
        Returns:
            relative_closeness: 相对接近度
        """
        # 避免除零错误和无穷大值
        denominator = distance_to_best + distance_to_worst
        
        # 处理无穷大和NaN值
        denominator = np.where(np.isinf(denominator) | np.isnan(denominator), 1e10, denominator)
        denominator = np.where(denominator == 0, 1e-10, denominator)
        
        relative_closeness = distance_to_worst / denominator
        
        # 确保结果在有效范围内
        relative_closeness = np.where(np.isinf(relative_closeness) | np.isnan(relative_closeness), 0.0, relative_closeness)
        relative_closeness = np.clip(relative_closeness, 0.0, 1.0)
        
        return relative_closeness
    
    def rank_alternatives(self, relative_closeness: np.ndarray) -> np.ndarray:
        """
        对方案进行排序
        
        Args:
            relative_closeness: 相对接近度
            
        Returns:
            rankings: 排名数组
        """
        # 使用argsort进行排序，值越大排名越靠前
        rankings = np.argsort(relative_closeness)[::-1]
        
        return rankings
    
    def evaluate(self, houses_data: List[Dict]) -> List[Dict]:
        """
        执行TOPSIS评估
        
        Args:
            houses_data: 房源数据列表
            
        Returns:
            results: 评估结果列表
        """
        if not houses_data:
            return []
        
        # 归一化权重
        self.normalize_weights()
        
        # 创建决策矩阵
        decision_matrix, criteria_names = self.create_decision_matrix(houses_data)
        
        # 标准化矩阵
        normalized_matrix = self.normalize_matrix(decision_matrix)
        
        # 计算加权矩阵
        weighted_matrix = self.calculate_weighted_matrix(normalized_matrix)
        
        # 找到理想解
        ideal_best, ideal_worst = self.find_ideal_solutions(weighted_matrix)
        
        # 计算距离
        distance_to_best, distance_to_worst = self.calculate_distances(
            weighted_matrix, ideal_best, ideal_worst
        )
        
        # 计算相对接近度
        relative_closeness = self.calculate_relative_closeness(
            distance_to_best, distance_to_worst
        )
        
        # 排序
        rankings = self.rank_alternatives(relative_closeness)
        
        # 构建结果
        results = []
        for i, house_idx in enumerate(rankings):
            house = houses_data[house_idx].copy()
            
            # 确保所有数值都是有效的
            score = relative_closeness[house_idx]
            if np.isinf(score) or np.isnan(score):
                score = 0.0
            
            house['topsis_score'] = float(score)
            house['topsis_rank'] = i + 1
            
            # 处理距离值
            dist_best = distance_to_best[house_idx]
            dist_worst = distance_to_worst[house_idx]
            
            if np.isinf(dist_best) or np.isnan(dist_best):
                dist_best = 1e10
            if np.isinf(dist_worst) or np.isnan(dist_worst):
                dist_worst = 1e10
                
            house['distance_to_best'] = float(dist_best)
            house['distance_to_worst'] = float(dist_worst)
            
            # 添加详细的计算步骤信息
            house['calculation_details'] = {
                'algorithm': 'TOPSIS',
                'normalized_values': {
                    criterion: float(normalized_matrix[house_idx, j]) 
                    for j, criterion in enumerate(criteria_names)
                },
                'weighted_values': {
                    criterion: float(weighted_matrix[house_idx, j]) 
                    for j, criterion in enumerate(criteria_names)
                },
                'ideal_best': {
                    criterion: float(ideal_best[j])
                    for j, criterion in enumerate(criteria_names)
                },
                'ideal_worst': {
                    criterion: float(ideal_worst[j])
                    for j, criterion in enumerate(criteria_names)
                },
                'distance_components': {
                    'to_best': {
                        criterion: float(abs(weighted_matrix[house_idx, j] - ideal_best[j]))
                        for j, criterion in enumerate(criteria_names)
                    },
                    'to_worst': {
                        criterion: float(abs(weighted_matrix[house_idx, j] - ideal_worst[j]))
                        for j, criterion in enumerate(criteria_names)
                    }
                },
                'criteria_weights': dict(self.criteria_weights),
                'score_explanation': self._generate_score_explanation(
                    house, score, criteria_names, weighted_matrix[house_idx], i + 1
                )
            }
            
            # 添加各项评分
            for criterion in criteria_names:
                mapped_criterion = self.criteria_mapping[criterion]
                score_value = house.get(mapped_criterion, 0)
                if np.isinf(score_value) or np.isnan(score_value):
                    score_value = 0.0
                house[f'{criterion}_score'] = score_value
            
            results.append(house)
        
        return results
    
    def _generate_score_explanation(self, house: Dict, score: float, criteria_names: List[str], weighted_values: np.ndarray, rank: int) -> str:
        """
        生成评分解释说明
        
        Args:
            house: 房源数据
            score: TOPSIS评分
            criteria_names: 准则名称列表
            weighted_values: 加权后的值
            rank: 排名
            
        Returns:
            explanation: 评分解释文本
        """
        explanation_parts = []
        
        # 评分等级
        if score >= 0.8:
            grade = "优秀"
            grade_desc = "该房源在多个维度表现突出，是理想的选择"
        elif score >= 0.6:
            grade = "良好"
            grade_desc = "该房源整体表现不错，值得考虑"
        elif score >= 0.4:
            grade = "一般"
            grade_desc = "该房源表现中等，有一定优缺点"
        else:
            grade = "较差"
            grade_desc = "该房源在多个维度存在不足，需要谨慎考虑"
        
        explanation_parts.append(f"🏆 排名: 第{rank}位")
        explanation_parts.append(f"📊 综合评分: {score:.3f} ({grade})")
        explanation_parts.append(f"💭 评价: {grade_desc}")
        explanation_parts.append("")
        
        # 各项指标详细分析
        explanation_parts.append("📈 各项指标分析:")
        
        criterion_names_zh = {
            'price': '💰 价格指标',
            'area': '📐 面积指标', 
            'location': '📍 位置指标',
            'transportation': '🚇 交通指标',
            'facility': '🏪 设施指标'
        }
        
        criterion_performance = []
        for i, criterion in enumerate(criteria_names):
            weight = self.criteria_weights[criterion]
            weighted_value = weighted_values[i]
            contribution = weight * weighted_value
            
            # 计算该指标的表现等级
            if weighted_value >= 0.8:
                performance = "优秀"
            elif weighted_value >= 0.6:
                performance = "良好"
            elif weighted_value >= 0.4:
                performance = "一般"
            else:
                performance = "较差"
            
            criterion_performance.append((criterion, weight, weighted_value, contribution, performance))
            
            explanation_parts.append(
                f"  {criterion_names_zh.get(criterion, criterion)}: "
                f"{performance} (权重{weight:.1%} × 标准值{weighted_value:.3f} = 贡献{contribution:.3f})"
            )
        
        # 找出最强和最弱的指标
        criterion_performance.sort(key=lambda x: x[3], reverse=True)  # 按贡献度排序
        
        explanation_parts.append("")
        explanation_parts.append("🎯 优势分析:")
        best_criteria = criterion_performance[:2]  # 前两名
        for criterion, weight, weighted_value, contribution, performance in best_criteria:
            explanation_parts.append(f"  ✅ {criterion_names_zh.get(criterion, criterion)}表现{performance}，贡献度{contribution:.3f}")
        
        explanation_parts.append("")
        explanation_parts.append("⚠️ 改进空间:")
        worst_criteria = criterion_performance[-2:]  # 后两名
        for criterion, weight, weighted_value, contribution, performance in worst_criteria:
            explanation_parts.append(f"  📝 {criterion_names_zh.get(criterion, criterion)}表现{performance}，有提升空间")
        
        return "\n".join(explanation_parts)
    
    def get_algorithm_info(self) -> Dict:
        """获取算法信息"""
        return {
            'name': 'TOPSIS',
            'description': 'Technique for Order Preference by Similarity to an Ideal Solution',
            'criteria_weights': self.criteria_weights,
            'criteria_types': self.criteria_types
        }
