# 创建 backend/init_data.py
from app import create_app, db
from models.house import House
import random

def init_sample_data():
    """初始化示例房源数据"""
    app = create_app()
    with app.app_context():
        # 清除现有数据
        House.query.delete()
        
        # 示例数据
        districts = ['朝阳区', '海淀区', '西城区', '东城区', '丰台区', '石景山区']
        building_types = ['住宅', '公寓', '别墅']
        orientations = ['南', '北', '东', '西', '南北', '东西']
        decorations = ['精装', '简装', '毛坯']
        
        sample_houses = []
        for i in range(100):  # 生成100条示例数据
            house = House(
                title=f'优质房源{i+1}号',
                price=random.randint(3000, 15000),
                area=random.randint(50, 150),
                rooms=random.randint(1, 4),
                floor=f'{random.randint(1, 20)}层',
                building_type=random.choice(building_types),
                orientation=random.choice(orientations),
                district=random.choice(districts),
                address=f'{random.choice(districts)}某某街道{i+1}号',
                latitude=39.9 + random.random() * 0.2,
                longitude=116.3 + random.random() * 0.4,
                subway_distance=random.randint(100, 2000),
                bus_stops=random.randint(1, 5),
                parking=random.choice([True, False]),
                schools=random.randint(0, 3),
                hospitals=random.randint(0, 2),
                shopping_centers=random.randint(0, 3),
                parks=random.randint(0, 2),
                decoration=random.choice(decorations),
                heating='集中供暖',
                air_conditioning=random.choice([True, False]),
                balcony=random.choice([True, False]),
                elevator=random.choice([True, False]),
                source='sample_data'
            )
            
            # 计算评分
            house.calculate_scores({})
            sample_houses.append(house)
        
        # 批量插入
        db.session.add_all(sample_houses)
        db.session.commit()
        print(f"成功初始化{len(sample_houses)}条示例数据")

if __name__ == '__main__':
    init_sample_data()