from typing import List, Dict, Optional
from algorithms import TOPSIS, AHP, ELECTRE, ParetoAnalysis
from models.house import House
from models.evaluation_result import EvaluationResult
from app import db

class RecommendationService:
    """推荐服务类"""
    
    def __init__(self):
        """初始化服务"""
        pass
    
    def get_recommendations(self, user_preferences: Dict, 
                           algorithm: str = 'TOPSIS',
                           n_recommendations: int = 10) -> Dict:
        """
        获取房源推荐
        
        Args:
            user_preferences: 用户偏好
            algorithm: 推荐算法
            n_recommendations: 推荐数量
            
        Returns:
            recommendations: 推荐结果
        """
        # 获取房源数据
        houses = House.query.all()
        
        # 计算评分
        weights = user_preferences.get('weights', {})
        for house in houses:
            house.calculate_scores(weights)
        
        # 转换为字典格式
        houses_data = [house.to_dict() for house in houses]
        
        # 根据算法获取推荐
        if algorithm == 'TOPSIS':
            topsis = TOPSIS(weights)
            results = topsis.evaluate(houses_data)
        elif algorithm == 'AHP':
            ahp = AHP()
            results = ahp.evaluate_houses(houses_data, weights)
        elif algorithm == 'ELECTRE':
            electre = ELECTRE(weights)
            results = electre.evaluate(houses_data)
        else:
            raise ValueError(f'不支持的算法: {algorithm}')
        
        # 获取Pareto前沿解
        pareto_analysis = ParetoAnalysis()
        pareto_houses = pareto_analysis.get_pareto_houses(
            houses_data, n_recommendations
        )
        
        return {
            'algorithm': algorithm,
            'recommendations': results[:n_recommendations],
            'pareto_frontier': pareto_houses,
            'total_houses': len(houses_data),
            'user_preferences': user_preferences
        }
    
    def compare_algorithms(self, user_preferences: Dict, 
                          houses_data: List[Dict]) -> Dict:
        """
        比较不同算法的推荐结果
        
        Args:
            user_preferences: 用户偏好
            houses_data: 房源数据
            
        Returns:
            comparison: 算法比较结果
        """
        weights = user_preferences.get('weights', {})
        
        # 运行不同算法
        algorithms = {
            'TOPSIS': TOPSIS(weights),
            'AHP': AHP(),
            'ELECTRE': ELECTRE(weights)
        }
        
        results = {}
        for name, algorithm in algorithms.items():
            if name == 'AHP':
                results[name] = algorithm.evaluate_houses(houses_data, weights)
            else:
                results[name] = algorithm.evaluate(houses_data)
        
        # 分析结果一致性
        consistency_analysis = self._analyze_consistency(results)
        
        return {
            'algorithm_results': results,
            'consistency_analysis': consistency_analysis
        }
    
    def _analyze_consistency(self, algorithm_results: Dict) -> Dict:
        """
        分析算法结果的一致性
        
        Args:
            algorithm_results: 各算法的结果
            
        Returns:
            consistency: 一致性分析结果
        """
        # 获取前10名房源的ID
        top_10_by_algorithm = {}
        for algorithm, results in algorithm_results.items():
            top_10_by_algorithm[algorithm] = [
                result['id'] for result in results[:10]
            ]
        
        # 计算算法间的重叠度
        overlap_matrix = {}
        algorithms = list(algorithm_results.keys())
        
        for i, alg1 in enumerate(algorithms):
            overlap_matrix[alg1] = {}
            for j, alg2 in enumerate(algorithms):
                if i == j:
                    overlap_matrix[alg1][alg2] = 1.0
                else:
                    set1 = set(top_10_by_algorithm[alg1])
                    set2 = set(top_10_by_algorithm[alg2])
                    
                    if len(set1) > 0 and len(set2) > 0:
                        overlap = len(set1.intersection(set2)) / len(set1.union(set2))
                        overlap_matrix[alg1][alg2] = overlap
                    else:
                        overlap_matrix[alg1][alg2] = 0.0
        
        # 计算平均重叠度
        avg_overlap = {}
        for alg in algorithms:
            overlaps = [overlap_matrix[alg][other] for other in algorithms if other != alg]
            avg_overlap[alg] = sum(overlaps) / len(overlaps) if overlaps else 0.0
        
        return {
            'overlap_matrix': overlap_matrix,
            'average_overlap': avg_overlap
        }
    
    def get_pareto_analysis(self, houses_data: List[Dict], 
                           n_solutions: int = 10) -> Dict:
        """
        获取Pareto前沿分析
        
        Args:
            houses_data: 房源数据
            n_solutions: 解的数量
            
        Returns:
            pareto_analysis: Pareto分析结果
        """
        pareto_analysis = ParetoAnalysis()
        analysis_result = pareto_analysis.analyze_houses(houses_data, n_solutions)
        
        return analysis_result
    
    def save_evaluation_result(self, user_id: str, house_id: int, 
                              algorithm: str, scores: Dict) -> Dict:
        """
        保存评估结果
        
        Args:
            user_id: 用户ID
            house_id: 房源ID
            algorithm: 算法名称
            scores: 评分数据
            
        Returns:
            result: 保存的评估结果
        """
        # 查找现有结果
        existing_result = EvaluationResult.query.filter_by(
            user_id=user_id,
            house_id=house_id,
            algorithm=algorithm
        ).first()
        
        if existing_result:
            # 更新现有结果
            existing_result.update_scores(scores)
        else:
            # 创建新结果
            existing_result = EvaluationResult(
                user_id=user_id,
                house_id=house_id,
                algorithm=algorithm
            )
            existing_result.update_scores(scores)
            db.session.add(existing_result)
        
        db.session.commit()
        return existing_result.to_dict()
    
    def get_algorithm_performance(self, user_id: str) -> Dict:
        """
        获取算法性能统计
        
        Args:
            user_id: 用户ID
            
        Returns:
            performance: 性能统计
        """
        # 获取所有评估结果
        results = EvaluationResult.query.filter_by(user_id=user_id).all()
        
        # 按算法分组
        algorithm_stats = {}
        for result in results:
            algorithm = result.algorithm
            if algorithm not in algorithm_stats:
                algorithm_stats[algorithm] = {
                    'total_evaluations': 0,
                    'average_score': 0.0,
                    'score_distribution': {
                        'excellent': 0,  # 0.8-1.0
                        'good': 0,       # 0.6-0.8
                        'fair': 0,       # 0.4-0.6
                        'poor': 0        # 0.0-0.4
                    }
                }
            
            stats = algorithm_stats[algorithm]
            stats['total_evaluations'] += 1
            stats['average_score'] += result.overall_score
            
            # 分类评分
            score = result.overall_score
            if score >= 0.8:
                stats['score_distribution']['excellent'] += 1
            elif score >= 0.6:
                stats['score_distribution']['good'] += 1
            elif score >= 0.4:
                stats['score_distribution']['fair'] += 1
            else:
                stats['score_distribution']['poor'] += 1
        
        # 计算平均值
        for algorithm, stats in algorithm_stats.items():
            if stats['total_evaluations'] > 0:
                stats['average_score'] /= stats['total_evaluations']
        
        return algorithm_stats
    
    def get_recommendation_history(self, user_id: str, 
                                  limit: int = 50) -> List[Dict]:
        """
        获取推荐历史
        
        Args:
            user_id: 用户ID
            limit: 限制数量
            
        Returns:
            history: 推荐历史
        """
        results = EvaluationResult.query.filter_by(
            user_id=user_id
        ).order_by(
            EvaluationResult.created_at.desc()
        ).limit(limit).all()
        
        return [result.to_dict() for result in results]
    
    def export_recommendations(self, recommendations: List[Dict], 
                              format: str = 'json') -> str:
        """
        导出推荐结果
        
        Args:
            recommendations: 推荐结果
            format: 导出格式
            
        Returns:
            exported_data: 导出的数据
        """
        if format == 'json':
            import json
            return json.dumps(recommendations, ensure_ascii=False, indent=2)
        elif format == 'csv':
            import csv
            import io
            
            output = io.StringIO()
            if recommendations:
                writer = csv.DictWriter(output, fieldnames=recommendations[0].keys())
                writer.writeheader()
                writer.writerows(recommendations)
            
            return output.getvalue()
        else:
            raise ValueError(f'不支持的导出格式: {format}')
