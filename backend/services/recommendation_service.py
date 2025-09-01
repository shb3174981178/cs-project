#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
推荐服务
提供基于多算法的房源推荐功能
"""

from models.house import House
from models.evaluation_result import EvaluationResult
from app import db
from algorithms.topsis import TOPSIS
from algorithms.ahp import AHP
from algorithms.electre import ELECTRE
from algorithms.pareto import ParetoAnalysis
from typing import List, Dict, Optional
import logging
from utils.json_safe import clean_data_for_json
import math
import numpy as np

class RecommendationService:
    """推荐服务类"""
    
    def __init__(self):
        """初始化服务"""
        pass
    
    def get_recommendations(self, user_preferences: Dict, 
                           algorithm: str = 'TOPSIS',
                           n_recommendations: int = 10,
                           filters: Dict = None) -> Dict:
        """
        获取房源推荐
        
        Args:
            user_preferences: 用户偏好
            algorithm: 推荐算法
            n_recommendations: 推荐数量
            filters: 筛选条件
            
        Returns:
            recommendations: 推荐结果
        """
        # 验证算法
        supported_algorithms = ['TOPSIS', 'AHP', 'ELECTRE', 'PARETO']
        if algorithm not in supported_algorithms:
            raise ValueError(f'不支持的算法: {algorithm}。支持的算法: {", ".join(supported_algorithms)}')
        
        # 获取房源数据
        houses = House.query.all()
        
        # 应用筛选条件
        if filters:
            houses = self._apply_filters(houses, filters)
        
        # 检查是否有房源
        if not houses:
            return {
                'algorithm': algorithm,
                'recommendations': [],
                'pareto_frontier': [],
                'total_houses': 0,
                'user_preferences': user_preferences,
                'message': '没有找到符合条件的房源'
            }
        
        # 计算评分
        weights = user_preferences.get('weights', {})
        for house in houses:
            house.calculate_scores(weights)
        
        # 保存评分到数据库
        try:
            db.session.commit()
        except Exception as e:
            db.session.rollback()
            print(f"保存评分到数据库失败: {e}")
        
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
        elif algorithm == 'PARETO':
            pareto = ParetoAnalysis()
            results = pareto.get_pareto_houses(houses_data, n_recommendations)
        else:
            raise ValueError(f'不支持的算法: {algorithm}')
        
        # 基于五项权重进行综合评分并排序
        results = self._calculate_weighted_scores_and_sort(results, weights)
        
        # 获取Pareto前沿解
        pareto_analysis = ParetoAnalysis()
        pareto_houses = pareto_analysis.get_pareto_houses(
            houses_data, n_recommendations
        )
        
        # 清理数据，确保JSON序列化安全
        cleaned_recommendations = clean_data_for_json(results[:n_recommendations])
        cleaned_pareto = clean_data_for_json(pareto_houses)
        
        # 额外安全检查，确保没有无穷大值
        final_recommendations = []
        for rec in cleaned_recommendations:
            safe_rec = {}
            for key, value in rec.items():
                if isinstance(value, float):
                    if math.isnan(value) or math.isinf(value):
                        safe_rec[key] = 0.0
                    else:
                        safe_rec[key] = value
                else:
                    safe_rec[key] = value
            final_recommendations.append(safe_rec)
        
        return {
            'algorithm': algorithm,
            'recommendations': final_recommendations,
            'pareto_frontier': cleaned_pareto,
            'total_houses': len(houses_data),
            'user_preferences': user_preferences,
            'filters_applied': filters,
            'algorithm_info': self._get_algorithm_comparison_info(algorithm, final_recommendations)
        }
    
    def _apply_filters(self, houses: List[House], filters: Dict) -> List[House]:
        """
        应用筛选条件到房源列表
        
        Args:
            houses: 房源列表
            filters: 筛选条件
            
        Returns:
            filtered_houses: 筛选后的房源列表
        """
        filtered_houses = houses
        
        # 城市筛选
        if filters.get('city'):
            city = filters['city']
            filtered_houses = [h for h in filtered_houses if h.city == city]
        
        # 区域筛选 - 如果指定了区域，则严格限制在这些区域内
        if filters.get('district'):
            districts = filters['district']
            if isinstance(districts, list) and districts:
                # 只保留指定区域的房源，排除其他所有区域
                filtered_houses = [h for h in filtered_houses if h.district in districts]
            elif isinstance(districts, str) and districts:
                # 单个区域的情况
                filtered_houses = [h for h in filtered_houses if h.district == districts]
        
        # 数据源筛选
        if filters.get('data_sources'):
            sources = filters['data_sources']
            if isinstance(sources, list):
                filtered_houses = [h for h in filtered_houses if h.source in sources]
            else:
                filtered_houses = [h for h in filtered_houses if h.source == sources]
        
        # 指定房源ID筛选
        if filters.get('selected_house_ids'):
            house_ids = filters['selected_house_ids']
            filtered_houses = [h for h in filtered_houses if h.id in house_ids]
        
        # 价格范围筛选
        if filters.get('price_range'):
            price_range = filters['price_range']
            if price_range.get('min'):
                filtered_houses = [h for h in filtered_houses if h.price >= price_range['min']]
            if price_range.get('max'):
                filtered_houses = [h for h in filtered_houses if h.price <= price_range['max']]
        
        # 面积范围筛选
        if filters.get('area_range'):
            area_range = filters['area_range']
            if area_range.get('min'):
                filtered_houses = [h for h in filtered_houses if h.area >= area_range['min']]
            if area_range.get('max'):
                filtered_houses = [h for h in filtered_houses if h.area <= area_range['max']]
        
        return filtered_houses
    
    def _calculate_weighted_scores_and_sort(self, houses_data: List[Dict], weights: Dict) -> List[Dict]:
        """
        基于五项权重计算综合评分并按分数从高到低排序
        
        Args:
            houses_data: 房源数据列表
            weights: 权重字典
            
        Returns:
            sorted_houses: 按综合评分排序的房源列表
        """
        # 定义五项指标的评分字段
        score_fields = {
            'price': 'price_score',
            'area': 'area_score', 
            'floor': 'floor_score',
            'transportation': 'transportation_score',
            'house_type': 'house_type_score'
        }
        
        # 为每个房源计算综合评分
        for house in houses_data:
            weighted_score = 0.0
            
            # 计算加权综合评分
            for criterion, weight in weights.items():
                if criterion in score_fields:
                    score_field = score_fields[criterion]
                    score = house.get(score_field, 0.0)
                    weighted_score += weight * score
            
            # 保存综合评分
            house['weighted_comprehensive_score'] = weighted_score
            
            # 保存各项指标的详细评分
            house['detailed_scores'] = {}
            for criterion, weight in weights.items():
                if criterion in score_fields:
                    score_field = score_fields[criterion]
                    score = house.get(score_field, 0.0)
                    house['detailed_scores'][criterion] = {
                        'score': score,
                        'weight': weight,
                        'contribution': weight * score
                    }
        
        # 按综合评分从高到低排序
        sorted_houses = sorted(houses_data, key=lambda x: x.get('weighted_comprehensive_score', 0.0), reverse=True)
        
        # 添加排名
        for i, house in enumerate(sorted_houses):
            house['weighted_rank'] = i + 1
        
        return sorted_houses
    
    def _get_algorithm_comparison_info(self, algorithm: str, recommendations: List[Dict]) -> Dict:
        """
        获取算法对比信息
        
        Args:
            algorithm: 当前使用的算法
            recommendations: 推荐结果
            
        Returns:
            comparison_info: 算法对比信息
        """
        algorithm_descriptions = {
            'TOPSIS': {
                'name': '逼近理想解排序法',
                'description': '通过计算与理想解和负理想解的距离来排序',
                'strengths': ['考虑所有备选方案', '数学基础严谨', '结果稳定'],
                'weaknesses': ['对权重敏感', '需要量化所有指标'],
                'best_for': '需要综合评价多个量化指标时',
                'score_range': '0-1',
                'score_meaning': '越接近1表示越接近理想解'
            },
            'AHP': {
                'name': '层次分析法',
                'description': '通过构建层次结构和两两比较来确定权重',
                'strengths': ['处理定性指标', '层次结构清晰', '一致性检验'],
                'weaknesses': ['主观性较强', '比较矩阵复杂', '计算量大'],
                'best_for': '需要处理定性和定量混合指标时',
                'score_range': '0-1',
                'score_meaning': '权重值，表示在所有方案中的相对重要性'
            },
            'ELECTRE': {
                'name': '消去和选择转换算法',
                'description': '基于优势关系的排序方法，考虑一致性和不一致性',
                'strengths': ['处理不可比方案', '阈值判断', '优势关系明确'],
                'weaknesses': ['参数设置复杂', '可能出现无法比较的情况'],
                'best_for': '需要明确优劣关系且允许部分不可比时',
                'score_range': '净流量值',
                'score_meaning': '正值表示优势，负值表示劣势，绝对值表示优势强度'
            },
            'PARETO': {
                'name': '帕累托最优解算法',
                'description': '基于帕累托最优原理寻找非支配解集',
                'strengths': ['多目标优化', '非支配解集', '权衡分析'],
                'weaknesses': ['解集可能较大', '需要后续选择', '计算复杂'],
                'best_for': '需要多目标决策和权衡分析时',
                'score_range': '支配关系',
                'score_meaning': '非支配解表示在所有目标上都不被其他解完全超越'
            }
        }
        
        current_info = algorithm_descriptions.get(algorithm, {})
        
        # 分析推荐结果的分布
        if recommendations:
            # 使用新的加权综合评分
            scores = [rec.get('weighted_comprehensive_score', 0) for rec in recommendations]
            
            score_stats = {
                'mean': float(np.mean(scores)) if scores else 0,
                'std': float(np.std(scores)) if scores else 0,
                'min': float(np.min(scores)) if scores else 0,
                'max': float(np.max(scores)) if scores else 0,
                'range': float(np.max(scores) - np.min(scores)) if scores else 0
            }
        else:
            score_stats = {'mean': 0, 'std': 0, 'min': 0, 'max': 0, 'range': 0}
        
        return {
            'current_algorithm': current_info,
            'score_statistics': score_stats,
            'recommendation_quality': self._assess_recommendation_quality(recommendations, algorithm),
            'comparison_suggestions': self._generate_comparison_suggestions(algorithm, score_stats)
        }
    
    def _assess_recommendation_quality(self, recommendations: List[Dict], algorithm: str) -> Dict:
        """评估推荐质量"""
        if not recommendations:
            return {'quality': 'poor', 'reason': '无推荐结果'}
        
        # 使用新的加权综合评分评估质量
        scores = [rec.get('weighted_comprehensive_score', 0) for rec in recommendations]
        avg_score = np.mean(scores)
        score_range = np.max(scores) - np.min(scores) if len(scores) > 1 else 0
        
        if avg_score > 0.7:
            quality = 'excellent'
            reason = '推荐房源加权综合评分很高，各项指标表现优秀'
        elif avg_score > 0.5:
            quality = 'good'
            reason = '推荐房源加权综合评分良好，整体表现不错'
        elif avg_score > 0.3:
            quality = 'fair'
            reason = '推荐房源加权综合评分中等，有改进空间'
        else:
            quality = 'poor'
            reason = '推荐房源加权综合评分较低，建议调整权重或筛选条件'
        
        # 如果评分差异较大，说明排序效果更好
        if score_range > 0.2:
            reason += '，评分差异明显，排序效果良好'
        elif score_range < 0.05:
            reason += '，评分差异较小，建议调整权重设置'
        
        return {'quality': quality, 'reason': reason}
    
    def _generate_comparison_suggestions(self, current_algorithm: str, score_stats: Dict) -> List[str]:
        """生成算法对比建议"""
        suggestions = []
        
        # 基于加权综合评分的建议
        if score_stats['std'] < 0.1:
            suggestions.append("⚠️ 评分差异较小，建议调整权重设置以增加区分度")
        
        if score_stats['mean'] < 0.5:
            suggestions.append("💡 平均评分较低，建议调整筛选条件或权重设置")
        
        if score_stats['range'] > 0.3:
            suggestions.append("✅ 评分差异明显，排序效果良好")
        
        # 算法特定建议
        if current_algorithm == 'TOPSIS':
            suggestions.append("💡 当前使用TOPSIS算法，基于理想解距离进行排序")
            suggestions.append("💡 如需更注重专家判断，可尝试AHP算法")
        
        elif current_algorithm == 'AHP':
            suggestions.append("💡 当前使用AHP算法，基于层次分析进行排序")
            suggestions.append("💡 如需更客观的数值分析，可尝试TOPSIS算法")
        
        elif current_algorithm == 'ELECTRE':
            suggestions.append("💡 当前使用ELECTRE算法，基于优势关系进行排序")
            suggestions.append("💡 如需更直观的评分结果，可尝试TOPSIS算法")
        
        elif current_algorithm == 'PARETO':
            suggestions.append("💡 当前使用PARETO算法，基于帕累托最优进行多目标优化")
            suggestions.append("💡 如需单一综合评分，可尝试TOPSIS或AHP算法")
        
        return suggestions
    
    def analyze_algorithm_comparison(self, comparison_results: Dict, user_preferences: Dict) -> Dict:
        """
        分析算法对比结果
        
        Args:
            comparison_results: 各算法的推荐结果
            user_preferences: 用户偏好
            
        Returns:
            analysis: 对比分析结果
        """
        analysis = {
            'summary': {},
            'ranking_comparison': {},
            'score_distribution': {},
            'consensus_analysis': {},
            'recommendations': []
        }
        
        # 收集所有有效的推荐结果
        valid_results = {alg: result for alg, result in comparison_results.items() 
                        if 'error' not in result and result.get('recommendations')}
        
        if not valid_results:
            return {
                'summary': {'message': '所有算法都未能生成有效推荐结果'},
                'ranking_comparison': {},
                'score_distribution': {},
                'consensus_analysis': {},
                'recommendations': ['请检查筛选条件和房源数据']
            }
        
        # 汇总信息
        analysis['summary'] = {
            'algorithms_compared': list(valid_results.keys()),
            'total_algorithms': len(valid_results),
            'recommendation_counts': {
                alg: len(result['recommendations']) 
                for alg, result in valid_results.items()
            }
        }
        
        # 排名对比分析
        analysis['ranking_comparison'] = self._analyze_ranking_differences(valid_results)
        
        # 评分分布分析
        analysis['score_distribution'] = self._analyze_score_distributions(valid_results)
        
        # 一致性分析
        analysis['consensus_analysis'] = self._analyze_consensus(valid_results)
        
        # 生成建议
        analysis['recommendations'] = self._generate_comparison_recommendations(
            valid_results, user_preferences
        )
        
        return analysis
    
    def _analyze_ranking_differences(self, valid_results: Dict) -> Dict:
        """分析排名差异"""
        ranking_analysis = {}
        
        # 收集所有房源ID及其在不同算法中的排名
        house_rankings = {}
        
        for algorithm, result in valid_results.items():
            for rec in result['recommendations']:
                house_id = rec.get('id')
                if house_id:
                    if house_id not in house_rankings:
                        house_rankings[house_id] = {}
                    
                    # 获取排名
                    if algorithm == 'TOPSIS':
                        rank = rec.get('topsis_rank', 999)
                    elif algorithm == 'AHP':
                        rank = rec.get('ahp_rank', 999)
                    elif algorithm == 'ELECTRE':
                        rank = rec.get('electre_rank', 999)
                    else:
                        rank = 999
                    
                    house_rankings[house_id][algorithm] = rank
        
        # 分析排名一致性
        ranking_analysis['house_rankings'] = house_rankings
        ranking_analysis['consistency_score'] = self._calculate_ranking_consistency(house_rankings)
        
        return ranking_analysis
    
    def _analyze_score_distributions(self, valid_results: Dict) -> Dict:
        """分析评分分布"""
        distributions = {}
        
        for algorithm, result in valid_results.items():
            scores = []
            
            for rec in result['recommendations']:
                if algorithm == 'TOPSIS':
                    score = rec.get('topsis_score', 0)
                elif algorithm == 'AHP':
                    score = rec.get('ahp_score', 0)
                elif algorithm == 'ELECTRE':
                    score = rec.get('electre_score', 0)
                else:
                    score = 0
                scores.append(score)
            
            if scores:
                distributions[algorithm] = {
                    'mean': float(np.mean(scores)),
                    'std': float(np.std(scores)),
                    'min': float(np.min(scores)),
                    'max': float(np.max(scores)),
                    'range': float(np.max(scores) - np.min(scores))
                }
            else:
                distributions[algorithm] = {
                    'mean': 0, 'std': 0, 'min': 0, 'max': 0, 'range': 0
                }
        
        return distributions
    
    def _analyze_consensus(self, valid_results: Dict) -> Dict:
        """分析算法一致性"""
        # 找出在多个算法中都排名靠前的房源
        top_houses_by_algorithm = {}
        
        for algorithm, result in valid_results.items():
            top_houses = [rec.get('id') for rec in result['recommendations'][:3]]  # 前3名
            top_houses_by_algorithm[algorithm] = top_houses
        
        # 找出共同的优秀房源
        if len(top_houses_by_algorithm) >= 2:
            all_top_houses = set()
            for houses in top_houses_by_algorithm.values():
                all_top_houses.update(houses)
            
            consensus_houses = []
            for house_id in all_top_houses:
                appear_count = sum(1 for houses in top_houses_by_algorithm.values() 
                                 if house_id in houses)
                if appear_count >= len(top_houses_by_algorithm) * 0.6:  # 60%以上算法都认为优秀
                    consensus_houses.append(house_id)
            
            consensus_ratio = len(consensus_houses) / len(all_top_houses) if all_top_houses else 0
        else:
            consensus_houses = []
            consensus_ratio = 0
        
        return {
            'consensus_houses': consensus_houses,
            'consensus_ratio': consensus_ratio,
            'agreement_level': 'high' if consensus_ratio > 0.7 else 'medium' if consensus_ratio > 0.4 else 'low'
        }
    
    def _calculate_ranking_consistency(self, house_rankings: Dict) -> float:
        """计算排名一致性得分"""
        if not house_rankings:
            return 0.0
        
        consistency_scores = []
        
        for house_id, rankings in house_rankings.items():
            if len(rankings) >= 2:
                ranks = list(rankings.values())
                # 计算排名的标准差，标准差越小越一致
                rank_std = np.std(ranks)
                # 转换为一致性得分（0-1，1表示完全一致）
                consistency = 1 / (1 + rank_std)
                consistency_scores.append(consistency)
        
        return float(np.mean(consistency_scores)) if consistency_scores else 0.0
    
    def _generate_comparison_recommendations(self, valid_results: Dict, user_preferences: Dict) -> List[str]:
        """生成对比建议"""
        recommendations = []
        
        algorithms = list(valid_results.keys())
        
        if len(algorithms) == 1:
            recommendations.append(f"📊 仅使用了{algorithms[0]}算法，建议尝试其他算法进行对比")
        
        elif 'TOPSIS' in algorithms and 'AHP' in algorithms:
            recommendations.append("🔄 TOPSIS注重数值计算，AHP注重层次分析，两者结合可提供更全面的视角")
        
        elif 'TOPSIS' in algorithms and 'ELECTRE' in algorithms:
            recommendations.append("⚖️ TOPSIS提供连续评分，ELECTRE提供优势关系，可相互验证")
        
        elif 'AHP' in algorithms and 'ELECTRE' in algorithms:
            recommendations.append("🎯 AHP的权重分析与ELECTRE的优势判断相结合，有助于深入理解")
        
        # 根据用户权重设置给出建议
        weights = user_preferences.get('weights', {})
        max_weight_criterion = max(weights.items(), key=lambda x: x[1])[0] if weights else None
        
        if max_weight_criterion:
            criterion_names = {
                'price': '价格',
                'area': '面积',
                'location': '位置',
                'transportation': '交通',
                'facility': '设施'
            }
            recommendations.append(
                f"🎯 您最重视{criterion_names.get(max_weight_criterion, max_weight_criterion)}指标，"
                f"建议重点关注在该指标上表现突出的房源"
            )
        
        return recommendations
    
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
    
def get_lianjia_houses_for_recommend():
    client = MongoClient('mongodb://localhost:27017/')
    db = client['rent_house']
    houses = list(db['lianjia_houses'].find())
    # 可在此处做数据清洗和特征提取
    return houses
