// Register Service Worker for PWA support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker registration failed:', err));
    });
}

// Weather API configuration
const WEATHER_API_KEY = '50544a1b5fdb8f69b4367d12aa1ce8a6'; // Free tier key
const PREFECTURES = {
    '北海道': { lat: 43.2332, lon: 142.5658 },
    '青森県': { lat: 40.8244, lon: 140.7469 },
    '岩手県': { lat: 39.6917, lon: 141.1532 },
    '宮城県': { lat: 38.2688, lon: 140.8721 },
    '秋田県': { lat: 39.7200, lon: 140.1038 },
    '山形県': { lat: 38.2400, lon: 140.3630 },
    '福島県': { lat: 37.7597, lon: 140.4674 },
    '茨城県': { lat: 36.3426, lon: 140.4469 },
    '栃木県': { lat: 36.5628, lon: 139.8779 },
    '群馬県': { lat: 36.8923, lon: 139.0615 },
    '埼玉県': { lat: 35.8617, lon: 139.6455 },
    '千葉県': { lat: 35.6050, lon: 140.1233 },
    '東京都': { lat: 35.6762, lon: 139.6503 },
    '神奈川県': { lat: 35.4437, lon: 139.6380 },
    '新潟県': { lat: 37.9026, lon: 139.0328 },
    '富山県': { lat: 36.6953, lon: 137.2113 },
    '石川県': { lat: 36.5946, lon: 136.6563 },
    '福井県': { lat: 36.0641, lon: 136.2261 },
    '山梨県': { lat: 35.6640, lon: 138.5674 },
    '長野県': { lat: 36.6518, lon: 137.8707 },
    '岐阜県': { lat: 35.3910, lon: 136.7261 },
    '静岡県': { lat: 34.9769, lon: 138.3828 },
    '愛知県': { lat: 35.1815, lon: 136.9066 },
    '三重県': { lat: 34.7308, lon: 136.5085 },
    '滋賀県': { lat: 35.0081, lon: 135.8676 },
    '京都府': { lat: 35.0116, lon: 135.7681 },
    '大阪府': { lat: 34.6937, lon: 135.5023 },
    '兵庫県': { lat: 34.6901, lon: 135.1955 },
    '奈良県': { lat: 34.3488, lon: 135.8048 },
    '和歌山県': { lat: 34.2265, lon: 135.1670 },
    '鳥取県': { lat: 35.5039, lon: 134.2347 },
    '島根県': { lat: 35.4730, lon: 132.5552 },
    '岡山県': { lat: 34.6639, lon: 133.9344 },
    '広島県': { lat: 34.3996, lon: 132.4596 },
    '山口県': { lat: 34.1816, lon: 131.4944 },
    '徳島県': { lat: 34.0656, lon: 134.5596 },
    '香川県': { lat: 34.3397, lon: 134.0432 },
    '愛媛県': { lat: 33.8417, lon: 132.7662 },
    '高知県': { lat: 33.5904, lon: 133.5313 },
    '福岡県': { lat: 33.5904, lon: 130.4017 },
    '佐賀県': { lat: 33.2490, lon: 130.2996 },
    '長崎県': { lat: 32.7503, lon: 129.8779 },
    '熊本県': { lat: 32.7898, lon: 130.7418 },
    '大分県': { lat: 33.2381, lon: 131.6126 },
    '宮崎県': { lat: 31.9111, lon: 131.4230 },
    '鹿児島県': { lat: 31.5628, lon: 130.5579 },
    '沖縄県': { lat: 26.2128, lon: 127.6790 }
};

// App state
let appState = {
    currentPage: 'home',
    selectedPrefecture: null,
    weatherData: null,
    isOnline: navigator.onLine,
    useGPS: false
};

// Initialize app
console.log('Adding DOMContentLoaded listener');
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded fired');
    initializeApp();
    setupEventListeners();
    checkOnlineStatus();
});

// Also try immediate initialization if DOM is already loaded
if (document.readyState === 'loading') {
    console.log('Document still loading');
} else {
    console.log('Document already loaded, calling initializeApp immediately');
    initializeApp();
}

// Online/Offline detection
window.addEventListener('online', () => {
    appState.isOnline = true;
    updateOnlineStatus();
});

window.addEventListener('offline', () => {
    appState.isOnline = false;
    updateOnlineStatus();
});

function initializeApp() {
    console.log('initializeApp called');
    // Try to get GPS location first
    if ('geolocation' in navigator) {
        console.log('Requesting GPS location...');
        navigator.geolocation.getCurrentPosition(
            (position) => {
                console.log('GPS position received:', position.coords);
                appState.useGPS = true;
                const { latitude, longitude } = position.coords;
                findNearestPrefecture(latitude, longitude);
            },
            (error) => {
                console.log('GPS error:', error);
                showLocationSelect();
            },
            { timeout: 8000 }
        );
        setTimeout(() => {
            if (!appState.selectedPrefecture && appState.currentPage === 'home') {
                console.log('GPS timeout, showing location select');
                showLocationSelect();
            }
        }, 9000);
    } else {
        console.log('Geolocation not available');
        showLocationSelect();
    }
}

function findNearestPrefecture(lat, lon) {
    let nearest = null;
    let minDistance = Infinity;

    for (const [name, coords] of Object.entries(PREFECTURES)) {
        const distance = Math.sqrt(
            Math.pow(coords.lat - lat, 2) + Math.pow(coords.lon - lon, 2)
        );
        if (distance < minDistance) {
            minDistance = distance;
            nearest = name;
        }
    }

    if (nearest) {
        appState.selectedPrefecture = nearest;
        fetchWeatherAndJudge();
    } else {
        showLocationSelect();
    }
}

function showLocationSelect() {
    appState.currentPage = 'location-select';
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="header">
                <h1>🔥 焚火チェッカー</h1>
                <p>位置を選択</p>
            </div>
            
            <div class="location-select">
                <h2>都道府県を選択してください</h2>
                <div class="prefecture-grid" id="prefectureGrid"></div>
                <button class="button button-home" onclick="goHome()">トップに戻る</button>
            </div>
        </div>
    `;

    // Populate prefecture buttons
    const grid = document.getElementById('prefectureGrid');
    for (const prefecture of Object.keys(PREFECTURES)) {
        const btn = document.createElement('button');
        btn.className = 'prefecture-btn';
        btn.textContent = prefecture;
        btn.onclick = () => selectPrefecture(prefecture);
        grid.appendChild(btn);
    }
}

function selectPrefecture(prefecture) {
    appState.selectedPrefecture = prefecture;
    fetchWeatherAndJudge();
}

async function fetchWeatherAndJudge() {
    const prefecture = appState.selectedPrefecture;
    const coords = PREFECTURES[prefecture];

    // Show loading
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="loading">
                <div class="spinner"></div>
            </div>
        </div>
    `;

    try {
        // Fetch weather data from OpenWeatherMap (CORS-enabled endpoint)
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${WEATHER_API_KEY}&units=metric&lang=ja`
        );

        if (!response.ok) {
            throw new Error('Weather API error');
        }

        const data = await response.json();
        appState.weatherData = {
            windSpeed: data.wind?.speed || 0,
            humidity: data.main?.humidity || 50,
            precipitation: data.clouds?.all || 0,
            description: data.weather?.[0]?.description || '不明',
            temp: data.main?.temp || 0
        };
    } catch (error) {
        console.error('Weather fetch error:', error);
        // Use fallback data
        appState.weatherData = {
            windSpeed: 3.0,
            humidity: 50,
            precipitation: 0,
            description: 'オフライン',
            temp: 15
        };
    }

    showJudgmentResult();
}

function showJudgmentResult() {
    appState.currentPage = 'result';
    const weather = appState.weatherData;
    const prefecture = appState.selectedPrefecture;

    // Judge fire usage
    const judgment = judgeFireUsage(weather);

    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            ${!appState.isOnline ? '<div class="offline-badge">📡 オフライン モード</div>' : ''}
            
            <div class="header">
                <h1>🔥 焚火チェッカー</h1>
                <p>手動選択中</p>
            </div>

            <div class="location-info">
                <h3>📍 選択した位置</h3>
                <p>${prefecture}</p>
                <p style="font-size: 0.85rem; color: var(--muted); margin-top: 0.5rem;">
                    🕒 ${new Date().toLocaleString('ja-JP')}
                </p>
            </div>

            <div class="judgment-items">
                <h3 style="margin-top: 1rem;">🔥 火気使用 判定</h3>
                ${renderJudgmentItem('焚火', judgment.campfire)}
                ${renderJudgmentItem('薪ストーブ', judgment.woodStove)}
                ${renderJudgmentItem('ガス器具', judgment.gasAppliance)}
            </div>

            <div class="judgment-reason">
                <h4>📋 判定理由</h4>
                <p>
                    ・風速 ${weather.windSpeed.toFixed(1)}m/s<br>
                    ・湿度 ${weather.humidity}%<br>
                    ・降水量 ${weather.precipitation}%<br>
                    ・気温 ${weather.temp.toFixed(1)}°C<br>
                    ・天候 ${weather.description}
                </p>
            </div>

            <div class="button-group">
                <button class="button button-secondary" onclick="showLocationSelect()">変更</button>
                <button class="button button-primary" onclick="showLegalInfo()">罰則・根拠を見る</button>
                
                <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                    <button class="button button-share" onclick="shareInstagram()" style="flex: 1;">
                        📷 Instagram
                    </button>
                    <button class="button button-share x" onclick="shareX()" style="flex: 1;">
                        𝕏 X
                    </button>
                </div>

                <button class="button button-home" onclick="goHome()">トップに戻る</button>
            </div>
        </div>
    `;
}

function renderJudgmentItem(name, status) {
    const statusClass = status === '使用可' ? 'ok' : status === '要注意' ? 'warning' : 'ng';
    const icon = status === '使用可' ? '⭕' : status === '要注意' ? '⚠️' : '❌';
    
    return `
        <div class="judgment-item">
            <span class="judgment-item-name">${name}</span>
            <span class="judgment-status ${statusClass}">${icon} ${status}</span>
        </div>
    `;
}

function judgeFireUsage(weather) {
    const windSpeed = weather.windSpeed;
    const humidity = weather.humidity;

    // Judgment logic
    const campfire = windSpeed < 5 ? '使用可' : windSpeed < 8 ? '要注意' : '使用不可';
    const woodStove = windSpeed < 6 ? '使用可' : windSpeed < 9 ? '要注意' : '使用不可';
    const gasAppliance = windSpeed < 4 ? '使用可' : windSpeed < 7 ? '要注意' : '使用不可';

    return { campfire, woodStove, gasAppliance };
}

function showLegalInfo() {
    appState.currentPage = 'legal';
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="container">
            <div class="header">
                <h1>🔥 焚火チェッカー</h1>
                <p>罰則・根拠情報</p>
            </div>

            <div style="flex: 1; overflow-y: auto; margin-bottom: 1rem;">
                <h3>火気使用の判定基準</h3>
                <p style="margin: 1rem 0; line-height: 1.6;">
                    焚火やキャンプファイヤーの使用可否は、主に風速を基準に判定しています。
                    風速が高いほど火が広がりやすく、火災のリスクが高まります。
                </p>

                <h4 style="margin-top: 1.5rem; margin-bottom: 0.5rem;">焚火の判定基準</h4>
                <ul style="margin-left: 1rem; line-height: 1.8;">
                    <li>風速5m/s未満：使用可</li>
                    <li>風速5～8m/s：要注意</li>
                    <li>風速8m/s以上：使用不可</li>
                </ul>

                <h4 style="margin-top: 1.5rem; margin-bottom: 0.5rem;">薪ストーブの判定基準</h4>
                <ul style="margin-left: 1rem; line-height: 1.8;">
                    <li>風速6m/s未満：使用可</li>
                    <li>風速6～9m/s：要注意</li>
                    <li>風速9m/s以上：使用不可</li>
                </ul>

                <h4 style="margin-top: 1.5rem; margin-bottom: 0.5rem;">ガス器具の判定基準</h4>
                <ul style="margin-left: 1rem; line-height: 1.8;">
                    <li>風速4m/s未満：使用可</li>
                    <li>風速4～7m/s：要注意</li>
                    <li>風速7m/s以上：使用不可</li>
                </ul>

                <h3 style="margin-top: 2rem;">注意事項</h3>
                <p style="margin: 1rem 0; line-height: 1.6;">
                    本アプリの判定は参考情報です。実際の使用可否は、各地域の火災予防条例や
                    キャンプ場のルールに従ってください。火災警報が発令されている地域では、
                    風速に関わらず火気の使用が禁止される場合があります。
                </p>
            </div>

            <div class="button-group">
                <button class="button button-home" onclick="goHome()">トップに戻る</button>
            </div>
        </div>
    `;
}

function shareInstagram() {
    const text = `🔥 焚火チェッカーで${appState.selectedPrefecture}の焚火使用可否を確認しました！\n\nhttps://takibi-check.github.io.github.io`;
    const url = `https://www.instagram.com/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
}

function shareX() {
    const text = `🔥 焚火チェッカーで${appState.selectedPrefecture}の焚火使用可否を確認しました！ https://takibi-check.github.io.github.io`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
}

function goHome() {
    appState.currentPage = 'home';
    appState.selectedPrefecture = null;
    appState.weatherData = null;
    initializeApp();
}

function setupEventListeners() {
    // Add any additional event listeners here
}

function checkOnlineStatus() {
    updateOnlineStatus();
}

function updateOnlineStatus() {
    // Update UI based on online status if needed
    console.log('Online status:', appState.isOnline);
}
