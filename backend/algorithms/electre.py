import numpy as np
import pandas as pd
from typing import List, Dict, Tuple, Optional

class ELECTRE:
    """
    ELECTRE (Elimination and Choice Translating Reality) 算法
    用于多准则决策分析
    """
    
    def __init__(self, criteria_weights: Optional[Dict[str, float]] = None):
        """
        初始化ELECTRE算法
        
        Args:
            criteria_weights: 准则权重字典
        """
        self.criteria_weights = criteria_weights or {
            'price': 0.25,
            'area': 0.25,
            'location': 0.2,
            'transportation': 0.2,
            'facility': 0.1
        }
        
        # 准则类型
        self.criteria_types = {
            'price': 'cost',           # 价格越低越好
            'area': 'benefit',         # 面积越大越好
            'location': 'benefit',     # 位置评分越高越好
            'transportation': 'benefit', # 交通评分越高越好
            'facility': 'benefit'      # 设施评分越高越好
        }
        
        # 准则映射
        self.criteria_mapping = {
            'price': 'price_score',
            'area': 'area_score',
            'location': 'location_score',
            'transportation': 'transportation_score',
            'facility': 'facility_score'
        }
        
        # 阈值参数
        self.concordance_threshold = 0.6  # 一致性阈值
        self.discordance_threshold = 0.4  # 不一致性阈值
    
    def normalize_weights(self):
        """归一化权重"""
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
        标准化决策矩阵
        
        Args:
            decision_matrix: 原始决策矩阵
            
        Returns:
            normalized_matrix: 标准化后的矩阵
        """
        # 使用向量归一化
        squared_sums = np.sum(decision_matrix ** 2, axis=0)
        squared_sums = np.where(squared_sums == 0, 1, squared_sums)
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
    
    def calculate_concordance_matrix(self, weighted_matrix: np.ndarray) -> np.ndarray:
        """
        计算一致性矩阵
        
        Args:
            weighted_matrix: 加权标准化矩阵
            
        Returns:
            concordance_matrix: 一致性矩阵
        """
        n_houses = weighted_matrix.shape[0]
        concordance_matrix = np.zeros((n_houses, n_houses))
        
        for i in range(n_houses):
            for j in range(n_houses):
                if i != j:
                    concordance_sum = 0
                    total_weight = 0
                    
                    for k, criterion in enumerate(self.criteria_weights.keys()):
                        criterion_type = self.criteria_types[criterion]
                        weight = self.criteria_weights[criterion]
                        
                        if criterion_type == 'benefit':
                            # 效益型：值越大越好
                            if weighted_matrix[i, k] >= weighted_matrix[j, k]:
                                concordance_sum += weight
                        else:
                            # 成本型：值越小越好
                            if weighted_matrix[i, k] <= weighted_matrix[j, k]:
                                concordance_sum += weight
                        
                        total_weight += weight
                    
                    if total_weight > 0:
                        concordance_matrix[i, j] = concordance_sum / total_weight
        
        return concordance_matrix
    
    def calculate_discordance_matrix(self, weighted_matrix: np.ndarray) -> np.ndarray:
        """
        计算不一致性矩阵
        
        Args:
            weighted_matrix: 加权标准化矩阵
            
        Returns:
            discordance_matrix: 不一致性矩阵
        """
        n_houses = weighted_matrix.shape[0]
        discordance_matrix = np.zeros((n_houses, n_houses))
        
        for i in range(n_houses):
            for j in range(n_houses):
                if i != j:
                    max_discordance = 0
                    
                    for k, criterion in enumerate(self.criteria_weights.keys()):
                        criterion_type = self.criteria_types[criterion]
                        
                        if criterion_type == 'benefit':
                            # 效益型
                            if weighted_matrix[i, k] < weighted_matrix[j, k]:
                                discordance = (weighted_matrix[j, k] - weighted_matrix[i, k]) / \
                                            (np.max(weighted_matrix[:, k]) - np.min(weighted_matrix[:, k]) + 1e-10)
                                max_discordance = max(max_discordance, discordance)
                        else:
                            # 成本型
                            if weighted_matrix[i, k] > weighted_matrix[j, k]:
                                discordance = (weighted_matrix[i, k] - weighted_matrix[j, k]) / \
                                            (np.max(weighted_matrix[:, k]) - np.min(weighted_matrix[:, k]) + 1e-10)
                                max_discordance = max(max_discordance, discordance)
                    
                    discordance_matrix[i, j] = max_discordance
        
        return discordance_matrix
    
    def create_outranking_matrix(self, concordance_matrix: np.ndarray, 
                                discordance_matrix: np.ndarray) -> np.ndarray:
        """
        创建优势关系矩阵
        
        Args:
            concordance_matrix: 一致性矩阵
            discordance_matrix: 不一致性矩阵
            
        Returns:
            outranking_matrix: 优势关系矩阵
        """
        n_houses = concordance_matrix.shape[0]
        outranking_matrix = np.zeros((n_houses, n_houses))
        
        for i in range(n_houses):
            for j in range(n_houses):
                if i != j:
                    # 如果一致性大于阈值且不一致性小于阈值，则i优于j
                    if (concordance_matrix[i, j] >= self.concordance_threshold and 
                        discordance_matrix[i, j] <= self.discordance_threshold):
                        outranking_matrix[i, j] = 1
        
        return outranking_matrix
    
    def calculate_net_flow(self, outranking_matrix: np.ndarray) -> np.ndarray:
        """
        计算净流量
        
        Args:
            outranking_matrix: 优势关系矩阵
            
        Returns:
            net_flow: 净流量数组
        """
        n_houses = outranking_matrix.shape[0]
        
        # 流出量：该方案优于其他方案的数量
        outflow = np.sum(outranking_matrix, axis=1)
        
        # 流入量：其他方案优于该方案的数量
        inflow = np.sum(outranking_matrix, axis=0)
        
        # 净流量 = 流出量 - 流入量
        net_flow = outflow - inflow
        
        return net_flow
    
    def rank_alternatives(self, net_flow: np.ndarray) -> np.ndarray:
        """
        对方案进行排序
        
        Args:
            net_flow: 净流量数组
            
        Returns:
            rankings: 排名数组
        """
        # 按净流量降序排序
        rankings = np.argsort(net_flow)[::-1]
        
        return rankings
    
    def evaluate(self, houses_data: List[Dict]) -> List[Dict]:
        """
        执行ELECTRE评估
        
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
        
        # 计算一致性矩阵
        concordance_matrix = self.calculate_concordance_matrix(weighted_matrix)
        
        # 计算不一致性矩阵
        discordance_matrix = self.calculate_discordance_matrix(weighted_matrix)
        
        # 创建优势关系矩阵
        outranking_matrix = self.create_outranking_matrix(concordance_matrix, discordance_matrix)
        
        # 计算净流量
        net_flow = self.calculate_net_flow(outranking_matrix)
        
        # 排序
        rankings = self.rank_alternatives(net_flow)
        
        # 构建结果
        results = []
        for i, house_idx in enumerate(rankings):
            house = houses_data[house_idx].copy()
            house['electre_score'] = float(net_flow[house_idx])
            house['electre_rank'] = i + 1
            house['outflow'] = int(np.sum(outranking_matrix[house_idx, :]))
            house['inflow'] = int(np.sum(outranking_matrix[:, house_idx]))
            
            # 添加各项评分
            for criterion in criteria_names:
                mapped_criterion = self.criteria_mapping[criterion]
                house[f'{criterion}_score'] = house.get(mapped_criterion, 0)
            
            results.append(house)
        
        return results
    
    def get_algorithm_info(self) -> Dict:
        """获取算法信息"""
        return {
            'name': 'ELECTRE',
            'description': 'Elimination and Choice Translating Reality for multi-criteria decision making',
            'criteria_weights': self.criteria_weights,
            'criteria_types': self.criteria_types,
            'concordance_threshold': self.concordance_threshold,
            'discordance_threshold': self.discordance_threshold
        }
