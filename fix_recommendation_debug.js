// 推荐页面调试修复脚本
// 在浏览器控制台中运行此脚本来调试推荐功能

console.log('🔧 开始推荐功能调试...');

// 1. 测试基础API连接
async function testBasicAPI() {
    console.log('1. 测试基础API连接...');
    
    try {
        // 测试健康检查
        const healthResponse = await fetch('/api/health');
        const healthData = await healthResponse.json();
        console.log('✅ 健康检查:', healthData);
        
        // 测试房源API
        const housesResponse = await fetch('/api/houses?page=1&per_page=5');
        const housesData = await housesResponse.json();
        console.log('✅ 房源API:', housesData);
        
        return true;
    } catch (error) {
        console.error('❌ 基础API测试失败:', error);
        return false;
    }
}

// 2. 测试推荐API
async function testRecommendationAPI() {
    console.log('2. 测试推荐API...');
    
    const testData = {
        preferences: {
            weights: {
                price: 0.25,
                area: 0.25,
                location: 0.2,
                transportation: 0.2,
                facility: 0.1
            }
        },
        algorithm: 'TOPSIS',
        n_recommendations: 5
    };
    
    console.log('📤 发送数据:', testData);
    
    try {
        const response = await fetch('/api/recommendations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testData)
        });
        
        console.log('📥 响应状态:', response.status, response.statusText);
        console.log('📥 响应头:', Object.fromEntries(response.headers.entries()));
        
        const data = await response.json();
        console.log('📥 响应数据:', data);
        
        if (data.success) {
            console.log('✅ 推荐API成功!');
            console.log('   推荐结果数量:', data.data.recommendations.length);
            console.log('   Pareto前沿数量:', data.data.pareto_frontier.length);
            
            // 检查数据结构
            if (data.data.recommendations.length > 0) {
                const firstRec = data.data.recommendations[0];
                console.log('📋 第一个推荐结果的字段:', Object.keys(firstRec));
                console.log('📋 第一个推荐结果:', firstRec);
            }
            
            return data;
        } else {
            console.error('❌ 推荐API返回失败:', data.error);
            return null;
        }
    } catch (error) {
        console.error('❌ 推荐API请求失败:', error);
        return null;
    }
}

// 3. 检查表单数据
function checkFormData() {
    console.log('3. 检查表单数据...');
    
    // 尝试获取表单实例
    const formElements = document.querySelectorAll('.ant-form');
    console.log('找到表单元素:', formElements.length);
    
    // 检查权重滑块
    const sliders = document.querySelectorAll('.ant-slider');
    console.log('找到滑块元素:', sliders.length);
    
    // 检查按钮
    const buttons = document.querySelectorAll('button');
    console.log('找到按钮元素:', buttons.length);
    
    // 检查是否有错误信息
    const errorElements = document.querySelectorAll('.ant-message-error');
    if (errorElements.length > 0) {
        console.log('⚠️ 发现错误信息元素:', errorElements);
    }
}

// 4. 模拟表单提交
function simulateFormSubmit() {
    console.log('4. 模拟表单提交...');
    
    // 查找"开始推荐"按钮
    const submitButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
        btn.textContent.includes('开始推荐') || btn.textContent.includes('测试推荐')
    );
    
    console.log('找到提交按钮:', submitButtons.length);
    
    if (submitButtons.length > 0) {
        console.log('🖱️ 点击第一个提交按钮...');
        submitButtons[0].click();
    } else {
        console.log('⚠️ 未找到提交按钮');
    }
}

// 5. 检查网络请求
function monitorNetworkRequests() {
    console.log('5. 开始监控网络请求...');
    
    // 重写fetch函数来监控请求
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        console.log('🌐 发起fetch请求:', args[0], args[1]);
        
        return originalFetch.apply(this, args)
            .then(response => {
                console.log('📥 fetch响应:', response.status, response.url);
                return response;
            })
            .catch(error => {
                console.error('❌ fetch失败:', error, args[0]);
                throw error;
            });
    };
    
    console.log('✅ 网络请求监控已启用');
}

// 主调试函数
async function runDebug() {
    console.log('🚀 开始完整调试流程...');
    console.log('==========================================');
    
    // 启用网络监控
    monitorNetworkRequests();
    
    // 检查表单
    checkFormData();
    
    // 测试API
    const apiWorking = await testBasicAPI();
    if (!apiWorking) {
        console.log('❌ 基础API测试失败，停止调试');
        return;
    }
    
    // 测试推荐API
    const recResult = await testRecommendationAPI();
    if (recResult) {
        console.log('✅ 推荐API测试成功');
    }
    
    console.log('==========================================');
    console.log('🎯 调试完成! 现在可以尝试在页面上操作');
    console.log('💡 提示: 打开Network标签页查看实际请求');
}

// 自动运行调试
runDebug();

// 导出函数供手动调用
window.debugRecommendation = {
    testBasicAPI,
    testRecommendationAPI,
    checkFormData,
    simulateFormSubmit,
    runDebug
};
