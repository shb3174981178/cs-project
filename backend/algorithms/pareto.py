import numpy as np
import pandas as pd
from typing import List, Dict, Tuple, Optional
from scipy.spatial.distance import pdist, squareform

class ParetoAnalysis:
    """
    Pareto前沿分析模块
    用于从多目标优化结果中提取非支配解
    """
    
    def __init__(self, objectives: Optional[List[str]] = None):
        """
        初始化Pareto分析
        
        Args:
            objectives: 目标函数名称列表
        """
        self.objectives = objectives or [
            'price_score', 'area_score', 'floor_score', 
            'transportation_score', 'house_type_score'
        ]
        
        # 定义目标类型：minimize(最小化) 或 maximize(最大化)
        self.objective_types = {
            'price_score': 'minimize',      # 价格越低越好
            'area_score': 'maximize',       # 面积越大越好
            'floor_score': 'maximize',      # 楼层评分越高越好
            'transportation_score': 'maximize', # 交通评分越高越好
            'house_type_score': 'maximize'  # 房屋种类评分越高越好
        }
    
    def is_dominated(self, solution1: np.ndarray, solution2: np.ndarray) -> bool:
        """
        判断solution1是否被solution2支配
        
        Args:
            solution1: 解1的目标值数组
            solution2: 解2的目标值数组
            
        Returns:
            bool: True表示solution1被solution2支配
        """
        # 检查solution2是否至少在一个目标上优于solution1
        # 且在其他所有目标上不劣于solution1
        better_in_at_least_one = False
        
        for i, obj_name in enumerate(self.objectives):
            obj_type = self.objective_types[obj_name]
            
            if obj_type == 'maximize':
                # 最大化目标：值越大越好
                if solution2[i] > solution1[i]:
                    better_in_at_least_one = True
                elif solution2[i] < solution1[i]:
                    return False  # solution2在某个目标上劣于solution1
            else:
                # 最小化目标：值越小越好
                if solution2[i] < solution1[i]:
                    better_in_at_least_one = True
                elif solution2[i] > solution1[i]:
                    return False  # solution2在某个目标上劣于solution1
        
        return better_in_at_least_one
    
    def find_pareto_front(self, solutions: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        找到Pareto前沿解
        
        Args:
            solutions: 解的目标值矩阵，每行是一个解
            
        Returns:
            pareto_solutions: Pareto前沿解
            pareto_indices: Pareto前沿解的索引
        """
        n_solutions = solutions.shape[0]
        is_pareto = np.ones(n_solutions, dtype=bool)
        
        # 检查每对解
        for i in range(n_solutions):
            for j in range(n_solutions):
                if i != j and is_pareto[i]:
                    if self.is_dominated(solutions[i], solutions[j]):
                        is_pareto[i] = False
                        break
        
        pareto_indices = np.where(is_pareto)[0]
        pareto_solutions = solutions[pareto_indices]
        
        return pareto_solutions, pareto_indices
    
    def calculate_pareto_rank(self, solutions: np.ndarray) -> np.ndarray:
        """
        计算Pareto等级（非支配排序）
        
        Args:
            solutions: 解的目标值矩阵
            
        Returns:
            ranks: 每个解的Pareto等级
        """
        n_solutions = solutions.shape[0]
        ranks = np.zeros(n_solutions, dtype=int)
        current_rank = 0
        remaining_solutions = np.arange(n_solutions)
        
        while len(remaining_solutions) > 0:
            # 找到当前等级的非支配解
            current_solutions = solutions[remaining_solutions]
            pareto_solutions, pareto_indices = self.find_pareto_front(current_solutions)
            
            # 分配等级
            for idx in pareto_indices:
                ranks[remaining_solutions[idx]] = current_rank
            
            # 移除已分配等级的解
            remaining_solutions = np.delete(remaining_solutions, pareto_indices)
            current_rank += 1
        
        return ranks
    
    def calculate_crowding_distance(self, pareto_solutions: np.ndarray) -> np.ndarray:
        """
        计算拥挤度距离（用于多样性评估）
        
        Args:
            pareto_solutions: Pareto前沿解
            
        Returns:
            crowding_distances: 拥挤度距离数组
        """
        n_solutions, n_objectives = pareto_solutions.shape
        crowding_distances = np.zeros(n_solutions)
        
        if n_solutions <= 2:
            # 如果解的数量小于等于2，拥挤度距离设为无穷大
            crowding_distances.fill(np.inf)
            return crowding_distances
        
        for obj_idx in range(n_objectives):
            # 对每个目标进行排序
            sorted_indices = np.argsort(pareto_solutions[:, obj_idx])
            sorted_solutions = pareto_solutions[sorted_indices]
            
            # 边界解的拥挤度距离设为无穷大
            crowding_distances[sorted_indices[0]] = np.inf
            crowding_distances[sorted_indices[-1]] = np.inf
            
            # 计算中间解的拥挤度距离
            obj_range = sorted_solutions[-1, obj_idx] - sorted_solutions[0, obj_idx]
            if obj_range > 0:
                for i in range(1, n_solutions - 1):
                    crowding_distances[sorted_indices[i]] += (
                        sorted_solutions[i + 1, obj_idx] - sorted_solutions[i - 1, obj_idx]
                    ) / obj_range
        
        return crowding_distances
    
    def select_diverse_solutions(self, pareto_solutions: np.ndarray, 
                                n_select: int) -> Tuple[np.ndarray, np.ndarray]:
        """
        选择多样性好的解
        
        Args:
            pareto_solutions: Pareto前沿解
            n_select: 要选择的解的数量
            
        Returns:
            selected_solutions: 选择的解
            selected_indices: 选择的解的索引
        """
        n_pareto = pareto_solutions.shape[0]
        
        if n_select >= n_pareto:
            # 如果需要的数量大于等于Pareto前沿解的数量，返回所有解
            return pareto_solutions, np.arange(n_pareto)
        
        # 计算拥挤度距离
        crowding_distances = self.calculate_crowding_distance(pareto_solutions)
        
        # 按拥挤度距离排序，选择拥挤度距离最大的解
        sorted_indices = np.argsort(crowding_distances)[::-1]
        selected_indices = sorted_indices[:n_select]
        selected_solutions = pareto_solutions[selected_indices]
        
        return selected_solutions, selected_indices
    
    def analyze_houses(self, houses_data: List[Dict], 
                      n_pareto: Optional[int] = None) -> Dict:
        """
        分析房源的Pareto前沿
        
        Args:
            houses_data: 房源数据列表
            n_pareto: 要选择的Pareto解的数量
            
        Returns:
            analysis_result: 分析结果
        """
        if not houses_data:
            return {
                'pareto_solutions': [],
                'pareto_indices': [],
                'ranks': [],
                'crowding_distances': [],
                'selected_solutions': [],
                'selected_indices': []
            }
        
        # 提取目标值
        n_houses = len(houses_data)
        solutions = np.zeros((n_houses, len(self.objectives)))
        
        for i, house in enumerate(houses_data):
            for j, obj_name in enumerate(self.objectives):
                solutions[i, j] = house.get(obj_name, 0)
        
        # 找到Pareto前沿解
        pareto_solutions, pareto_indices = self.find_pareto_front(solutions)
        
        # 计算Pareto等级
        ranks = self.calculate_pareto_rank(solutions)
        
        # 计算拥挤度距离
        crowding_distances = self.calculate_crowding_distance(pareto_solutions)
        
        # 选择多样性好的解
        if n_pareto is None:
            n_pareto = min(len(pareto_solutions), 10)  # 默认选择10个解
        
        selected_solutions, selected_indices = self.select_diverse_solutions(
            pareto_solutions, n_pareto
        )
        
        # 构建结果
        analysis_result = {
            'pareto_solutions': pareto_solutions.tolist(),
            'pareto_indices': pareto_indices.tolist(),
            'ranks': ranks.tolist(),
            'crowding_distances': crowding_distances.tolist(),
            'selected_solutions': selected_solutions.tolist(),
            'selected_indices': selected_indices.tolist(),
            'n_pareto': len(pareto_indices),
            'n_selected': len(selected_indices)
        }
        
        return analysis_result
    
    def get_pareto_houses(self, houses_data: List[Dict], 
                         n_select: Optional[int] = None) -> List[Dict]:
        """
        获取Pareto前沿房源
        
        Args:
            houses_data: 房源数据列表
            n_select: 要选择的房源数量
            
        Returns:
            pareto_houses: Pareto前沿房源列表
        """
        analysis_result = self.analyze_houses(houses_data, n_select)
        
        if not analysis_result['selected_indices']:
            return []
        
        # 获取Pareto前沿房源的索引
        pareto_indices = analysis_result['pareto_indices']
        selected_indices = analysis_result['selected_indices']
        
        # 映射到原始房源索引
        original_indices = [pareto_indices[i] for i in selected_indices]
        
        # 构建结果
        pareto_houses = []
        for i, original_idx in enumerate(original_indices):
            house = houses_data[original_idx].copy()
            house['pareto_rank'] = i + 1
            house['crowding_distance'] = analysis_result['crowding_distances'][selected_indices[i]]
            house['is_pareto_optimal'] = True
            
            pareto_houses.append(house)
        
        return pareto_houses
    
    def get_algorithm_info(self) -> Dict:
        """获取算法信息"""
        return {
            'name': 'Pareto Analysis',
            'description': 'Multi-objective optimization using Pareto frontier analysis',
            'objectives': self.objectives,
            'objective_types': self.objective_types
        }
