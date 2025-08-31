import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface House {
  title: string;
  price: number;
  area: string;
}

const LianjiaHouseList: React.FC = () => {
  const [houses, setHouses] = useState<House[]>([]);
  useEffect(() => {
    axios.get('/api/lianjia_houses').then(res => setHouses(res.data));
  }, []);
  return (
    <div>
      <h2>链家房源列表</h2>
      <ul>
        {houses.map((house, idx) => (
          <li key={idx}>{house.title} | {house.price} | {house.area}</li>
        ))}
      </ul>
    </div>
  );
};
export default LianjiaHouseList;