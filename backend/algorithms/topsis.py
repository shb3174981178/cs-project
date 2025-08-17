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
            'location': 0.2,
            'transportation': 0.2,
            'facility': 0.1
        }
        
        # 定义准则类型：benefit(效益型，越大越好) 或 cost(成本型，越小越好)
        self.criteria_types = {
            'price': 'cost',           # 价格越低越好
            'area': 'benefit',         # 面积越大越好
            'location': 'benefit',     # 位置评分越高越好
            'transportation': 'benefit', # 交通评分越高越好
            'facility': 'benefit'      # 设施评分越高越好
        }
        
        # 标准化准则名称
        self.criteria_mapping = {
            'price': 'price_score',
            'area': 'area_score',
            'location': 'location_score',
            'transportation': 'transportation_score',
            'facility': 'facility_score'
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
        # 避免除零错误
        denominator = distance_to_best + distance_to_worst
        denominator = np.where(denominator == 0, 1e-10, denominator)
        
        relative_closeness = distance_to_worst / denominator
        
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
            house['topsis_score'] = float(relative_closeness[house_idx])
            house['topsis_rank'] = i + 1
            house['distance_to_best'] = float(distance_to_best[house_idx])
            house['distance_to_worst'] = float(distance_to_worst[house_idx])
            
            # 添加各项评分
            for criterion in criteria_names:
                mapped_criterion = self.criteria_mapping[criterion]
                house[f'{criterion}_score'] = house.get(mapped_criterion, 0)
            
            results.append(house)
        
        return results
    
    def get_algorithm_info(self) -> Dict:
        """获取算法信息"""
        return {
            'name': 'TOPSIS',
            'description': 'Technique for Order Preference by Similarity to an Ideal Solution',
            'criteria_weights': self.criteria_weights,
            'criteria_types': self.criteria_types
        }
