import numpy as np
import pandas as pd
from typing import List, Dict, Tuple, Optional

class AHP:
    """
    AHP (Analytic Hierarchy Process) 层次分析法
    用于确定准则权重和方案排序
    """
    
    def __init__(self, criteria: Optional[List[str]] = None):
        """
        初始化AHP算法
        
        Args:
            criteria: 准则列表
        """
        self.criteria = criteria or [
            'price', 'area', 'location', 'transportation', 'facility'
        ]
        
        # 随机一致性指标RI值（用于一致性检验）
        self.RI_values = {
            1: 0, 2: 0, 3: 0.58, 4: 0.90, 5: 1.12,
            6: 1.24, 7: 1.32, 8: 1.41, 9: 1.45, 10: 1.49
        }
        
        # 默认的判断矩阵（基于经验）
        self.default_comparison_matrix = self._create_default_comparison_matrix()
    
    def _create_default_comparison_matrix(self) -> np.ndarray:
        """创建默认的判断矩阵"""
        n_criteria = len(self.criteria)
        matrix = np.ones((n_criteria, n_criteria))
        
        # 设置默认的相对重要性
        # 价格和面积相对重要，位置和交通次之，设施最不重要
        importance_ratios = {
            ('price', 'area'): 1.0,      # 价格和面积同等重要
            ('price', 'location'): 1.5,  # 价格比位置稍重要
            ('price', 'transportation'): 1.5,  # 价格比交通稍重要
            ('price', 'facility'): 2.0,  # 价格比设施重要
            ('area', 'location'): 1.5,   # 面积比位置稍重要
            ('area', 'transportation'): 1.5,  # 面积比交通稍重要
            ('area', 'facility'): 2.0,   # 面积比设施重要
            ('location', 'transportation'): 1.0,  # 位置和交通同等重要
            ('location', 'facility'): 1.5,  # 位置比设施稍重要
            ('transportation', 'facility'): 1.5  # 交通比设施稍重要
        }
        
        # 填充矩阵
        for i, criterion1 in enumerate(self.criteria):
            for j, criterion2 in enumerate(self.criteria):
                if i == j:
                    matrix[i, j] = 1.0
                elif i < j:
                    key = (criterion1, criterion2)
                    if key in importance_ratios:
                        matrix[i, j] = importance_ratios[key]
                        matrix[j, i] = 1.0 / importance_ratios[key]
        
        return matrix
    
    def set_comparison_matrix(self, comparison_matrix: np.ndarray):
        """
        设置判断矩阵
        
        Args:
            comparison_matrix: 判断矩阵
        """
        if comparison_matrix.shape != (len(self.criteria), len(self.criteria)):
            raise ValueError("判断矩阵维度不匹配")
        
        self.comparison_matrix = comparison_matrix
    
    def calculate_weights(self, comparison_matrix: Optional[np.ndarray] = None) -> Tuple[np.ndarray, float]:
        """
        计算权重向量
        
        Args:
            comparison_matrix: 判断矩阵，如果为None则使用默认矩阵
            
        Returns:
            weights: 权重向量
            consistency_ratio: 一致性比率
        """
        if comparison_matrix is None:
            comparison_matrix = self.default_comparison_matrix
        
        # 计算特征值和特征向量
        eigenvalues, eigenvectors = np.linalg.eig(comparison_matrix)
        
        # 找到最大特征值对应的特征向量
        max_eigenvalue_idx = np.argmax(np.real(eigenvalues))
        max_eigenvalue = np.real(eigenvalues[max_eigenvalue_idx])
        eigenvector = np.real(eigenvectors[:, max_eigenvalue_idx])
        
        # 归一化权重向量
        weights = eigenvector / np.sum(eigenvector)
        
        # 计算一致性比率
        consistency_ratio = self._calculate_consistency_ratio(
            comparison_matrix, max_eigenvalue
        )
        
        return weights, consistency_ratio
    
    def _calculate_consistency_ratio(self, comparison_matrix: np.ndarray, 
                                   max_eigenvalue: float) -> float:
        """
        计算一致性比率
        
        Args:
            comparison_matrix: 判断矩阵
            max_eigenvalue: 最大特征值
            
        Returns:
            consistency_ratio: 一致性比率
        """
        n = len(self.criteria)
        
        # 计算一致性指标CI
        CI = (max_eigenvalue - n) / (n - 1)
        
        # 获取随机一致性指标RI
        RI = self.RI_values.get(n, 1.0)
        
        # 计算一致性比率CR
        if RI > 0:
            consistency_ratio = CI / RI
        else:
            consistency_ratio = 0.0
        
        return consistency_ratio
    
    def is_consistent(self, consistency_ratio: float, threshold: float = 0.1) -> bool:
        """
        判断判断矩阵是否一致
        
        Args:
            consistency_ratio: 一致性比率
            threshold: 一致性阈值，默认0.1
            
        Returns:
            bool: True表示一致
        """
        return consistency_ratio < threshold
    
    def create_house_comparison_matrix(self, houses_data: List[Dict], 
                                     criterion: str) -> np.ndarray:
        """
        为特定准则创建房源比较矩阵
        
        Args:
            houses_data: 房源数据列表
            criterion: 准则名称
            
        Returns:
            comparison_matrix: 比较矩阵
        """
        n_houses = len(houses_data)
        matrix = np.ones((n_houses, n_houses))
        
        # 准则映射
        criterion_mapping = {
            'price': 'price_score',
            'area': 'area_score',
            'location': 'location_score',
            'transportation': 'transportation_score',
            'facility': 'facility_score'
        }
        
        mapped_criterion = criterion_mapping.get(criterion, criterion)
        
        # 填充比较矩阵
        for i in range(n_houses):
            for j in range(n_houses):
                if i != j:
                    value_i = houses_data[i].get(mapped_criterion, 0)
                    value_j = houses_data[j].get(mapped_criterion, 0)
                    
                    if value_j > 0:
                        ratio = value_i / value_j
                        # 限制比例范围在1/9到9之间
                        ratio = max(1/9, min(9, ratio))
                        matrix[i, j] = ratio
                        matrix[j, i] = 1.0 / ratio
        
        return matrix
    
    def evaluate_houses(self, houses_data: List[Dict], 
                       criteria_weights: Optional[Dict[str, float]] = None) -> List[Dict]:
        """
        使用AHP评估房源
        
        Args:
            houses_data: 房源数据列表
            criteria_weights: 准则权重字典
            
        Returns:
            results: 评估结果列表
        """
        if not houses_data:
            return []
        
        # 如果没有提供权重，使用默认权重
        if criteria_weights is None:
            weights, consistency_ratio = self.calculate_weights()
            criteria_weights = dict(zip(self.criteria, weights))
        
        # 为每个准则创建比较矩阵并计算权重
        house_weights_by_criterion = {}
        
        for criterion in self.criteria:
            comparison_matrix = self.create_house_comparison_matrix(
                houses_data, criterion
            )
            weights, _ = self.calculate_weights(comparison_matrix)
            house_weights_by_criterion[criterion] = weights
        
        # 计算综合权重
        n_houses = len(houses_data)
        overall_weights = np.zeros(n_houses)
        
        for i in range(n_houses):
            for criterion in self.criteria:
                criterion_weight = criteria_weights.get(criterion, 0)
                house_weight = house_weights_by_criterion[criterion][i]
                overall_weights[i] += criterion_weight * house_weight
        
        # 构建结果
        results = []
        for i, house in enumerate(houses_data):
            house_result = house.copy()
            house_result['ahp_score'] = float(overall_weights[i])
            house_result['ahp_rank'] = 0  # 稍后排序
            
            # 添加各项准则权重
            for criterion in self.criteria:
                house_result[f'{criterion}_ahp_weight'] = float(
                    house_weights_by_criterion[criterion][i]
                )
            
            results.append(house_result)
        
        # 排序
        sorted_indices = np.argsort(overall_weights)[::-1]
        for rank, idx in enumerate(sorted_indices):
            results[idx]['ahp_rank'] = rank + 1
        
        return results
    
    def get_algorithm_info(self) -> Dict:
        """获取算法信息"""
        return {
            'name': 'AHP',
            'description': 'Analytic Hierarchy Process for multi-criteria decision making',
            'criteria': self.criteria,
            'default_comparison_matrix': self.default_comparison_matrix.tolist()
        }
