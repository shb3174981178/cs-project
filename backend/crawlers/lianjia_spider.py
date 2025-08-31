import requests
from bs4 import BeautifulSoup
from datetime import datetime
import logging
import time
import random
from typing import List, Dict, Optional

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def fetch_lianjia_data(city='bj', pages=1):
    """
    抓取链家租房数据
    
    Args:
        city: 城市代码 (bj=北京, sh=上海, gz=广州, sz=深圳)
        pages: 抓取页数
        
    Returns:
        List[Dict]: 房源数据列表
    """
    houses = []
    base_url = f'https://{city}.lianjia.com/zufang/pg{{}}/'
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Cache-Control': 'max-age=0'
    }
    
    city_names = {
        'bj': '北京',
        'sh': '上海', 
        'gz': '广州',
        'sz': '深圳'
    }
    
    city_name = city_names.get(city, '北京')
    
    for page in range(1, pages + 1):
        try:
            url = base_url.format(page)
            logger.info(f"正在抓取第 {page} 页: {url}")
            
            # 添加随机延迟避免被封
            time.sleep(random.uniform(1, 3))
            
            response = requests.get(url, headers=headers, timeout=30)
            response.raise_for_status()
            
            # 解析HTML
            soup = BeautifulSoup(response.text, 'html.parser')
            
            # 尝试多种选择器
            house_selectors = [
                '.content__list .content__list--item',
                '.house-list .house-item', 
                '.rent-list .rent-item',
                '.list-item',
                '[data-component="list"] .item'
            ]
            
            house_elements = []
            for selector in house_selectors:
                house_elements = soup.select(selector)
                if house_elements:
                    logger.info(f"使用选择器 '{selector}' 找到 {len(house_elements)} 个房源")
                    break
            
            if not house_elements:
                logger.warning(f"第 {page} 页未找到房源数据")
                continue
            
            for house in house_elements:
                try:
                    house_data = extract_house_info(house, city_name)
                    if house_data:
                        houses.append(house_data)
                        logger.info(f"已抓取: {house_data['title']} | {house_data['price']}元/月")
                except Exception as e:
                    logger.warning(f"解析房源失败: {e}")
                    continue
                    
        except requests.RequestException as e:
            logger.error(f"请求失败: {url}, 错误: {e}")
            continue
        except Exception as e:
            logger.error(f"抓取第 {page} 页失败: {e}")
            continue
    
    logger.info(f"链家爬虫完成，共抓取 {len(houses)} 条房源数据")
    return houses

def extract_house_info(house_element, city_name: str) -> Optional[Dict]:
    """从房源元素中提取信息"""
    try:
        # 提取标题
        title_element = house_element.select_one('.content__list--item--title, .title, .house-title, .item-title')
        title = title_element.get_text(strip=True) if title_element else '未知标题'
        
        # 提取价格
        price_element = house_element.select_one('.content__list--item-price, .price, .house-price, .item-price')
        price_text = price_element.get_text(strip=True) if price_element else '0'
        price = extract_price_from_text(price_text)
        
        # 提取详细信息
        info_element = house_element.select_one('.content__list--item--des, .info, .house-info, .item-info')
        info_text = info_element.get_text(strip=True) if info_element else ''
        
        # 解析详细信息
        area = extract_area_from_text(info_text)
        rooms = extract_rooms_from_text(info_text)
        district = extract_district_from_text(info_text)
        
        house_data = {
            'title': title,
            'price': price,
            'area': area,
            'rooms': rooms,
            'district': district,
            'address': info_text,
            'city': city_name,
            'source': 'lianjia',
            'source_url': '',
            'crawled_at': datetime.now().isoformat(),
            'building_type': '住宅',
            'orientation': '未知',
            'floor': '未知',
            'decoration': '未知',
            'heating': '未知',
            'air_conditioning': '未知',
            'balcony': '未知',
            'elevator': '未知',
            'subway_distance': 0,
            'bus_stops': 0,
            'parking': '未知',
            'schools': 0,
            'hospitals': 0,
            'shopping_centers': 0,
            'parks': 0
        }
        
        return house_data
        
    except Exception as e:
        logger.warning(f"提取房源信息失败: {e}")
        return None

def extract_price_from_text(text: str) -> float:
    """从文本中提取价格"""
    try:
        import re
        price_match = re.search(r'(\d+)', text)
        return float(price_match.group(1)) if price_match else 0.0
    except:
        return 0.0

def extract_area_from_text(text: str) -> float:
    """从文本中提取面积"""
    try:
        import re
        area_match = re.search(r'(\d+(?:\.\d+)?)\s*㎡', text)
        return float(area_match.group(1)) if area_match else 0.0
    except:
        return 0.0

def extract_rooms_from_text(text: str) -> int:
    """从文本中提取房间数"""
    try:
        import re
        room_match = re.search(r'(\d+)室', text)
        return int(room_match.group(1)) if room_match else 1
    except:
        return 1

def extract_district_from_text(text: str) -> str:
    """从文本中提取区域"""
    try:
        import re
        district_match = re.search(r'([^·\s]+区)', text)
        return district_match.group(1) if district_match else '未知区域'
    except:
        return '未知区域'

if __name__ == '__main__':
    # 测试抓取
    houses = fetch_lianjia_data(city='bj', pages=2)
    print(f"抓取到 {len(houses)} 条房源数据")
    for house in houses[:3]:  # 显示前3条
        print(f"标题: {house['title']}")
        print(f"价格: {house['price']}元/月")
        print(f"区域: {house['district']}")
        print("---")