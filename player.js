//按下按鈕名稱由播放變暫停 按下暫停名稱又變回播放
//整合播放與暫停鍵
var myMusic = document.getElementById("myMusic");
var btnPlay = document.getElementById("btnPlay");
var volInfo = document.getElementById("volInfo");
var volRangeBar = document.getElementById("volRangeBar");
var musicTime = document.getElementById("musicTime");
var musicList = document.getElementById("musicList");
var progressBar = document.getElementById("progressBar");
var bottomLogo = document.getElementById("bottomLogo"); // 底部 Logo
var albumCover = document.getElementById("albumCover"); // 專輯封面
var lyricsList = document.getElementById("lyricsList"); // 歌詞列表
var canvas = document.getElementById("visualizerCanvas");
var canvasCtx = canvas.getContext("2d");
var audioCtx, analyser, dataArray, bufferLength;
var isAudioInited = false; // 用來判斷是否已經初始化過音頻 API
var isRandom = false; // 是否隨機播放
var isLoop = false;   // 是否單曲循環
var speedLevel = 0;   // 速度等級 (0:正常, 1:1.25倍, 2:1.5倍)
var lastLyricIndex = -1;

var songData = [
    {
        // 第 1 首: 告白氣球 (Music/airball.mp3)
        // 修正說明：依照您的指示，將第一句歌詞調整至 23 秒開始
        cover: "Music/cover_jay.jpg",
        lrc: "[00:00.00]告白氣球 - 周杰倫 (前奏欣賞)\n[00:23.00]塞納河畔 左岸的咖啡\n[00:26.00]我手一杯 品嚐你的美\n[00:29.00]留下唇印的嘴\n[00:34.00]花店玫瑰 名字寫錯誰\n[00:37.00]告白氣球 風吹到對街\n[00:40.00]微笑在天上飛\n[00:44.00]你說你有點難追 想讓我知難而退\n[00:49.00]禮物不需挑最貴 只要香榭的落葉\n[00:54.50]營造浪漫的約會 不害怕搞砸一切\n[01:00.00]擁有你就擁有 全世界\n[01:05.00]親愛的 愛上你 從那天起\n[01:11.00]甜蜜的很輕易\n[01:15.50]親愛的 別任性 你的眼睛\n[01:22.00]在說我願意\n[01:26.00](間奏欣賞)\n[01:48.80]塞納河畔 左岸的咖啡\n[01:51.50]我手一杯 品嚐你的美\n[01:54.50]留下唇印的嘴\n[01:59.30]花店玫瑰 名字寫錯誰\n[02:02.00]告白氣球 風吹到對街\n[02:05.00]微笑在天上飛\n[02:09.00]你說你有點難追 想讓我知難而退\n[02:14.50]禮物不需挑最貴 只要香榭的落葉\n[02:19.90]營造浪漫的約會 不害怕搞砸一切\n[02:25.00]擁有你就擁有 全世界\n[02:30.00]親愛的 愛上你 從那天起\n[02:36.00]甜蜜的很輕易\n[02:41.00]親愛的 別任性 你的眼睛\n[02:47.00]在說我願意\n[02:51.50]親愛的 愛上你 戀愛日記\n[02:58.00]飄香水的回憶\n[03:02.00]一整瓶 的夢境 全都有你\n[03:08.00]攪拌在一起\n[03:13.00]親愛的別任性 你的眼睛\n[03:21.00]在說我願意"
    },
    {
        // 第 2 首: Elysees
        cover: "Music/cover_elysees.jpg",
        lrc: "[00:00.00]未提供字幕\n[00:05.00]寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂寫了也看不懂"
    },
    {
        // 第 3 首: 私奔到月球
        cover: "Music/cover_mayday.jpg",
        lrc: "[00:00.00]私奔到月球 - 五月天\n[00:01.80]其實妳 是個心狠又手辣的小偷\n[00:07.00]我的心 我的呼吸和名字 都偷走\n[00:12.00]你才是 綁架我的兇手\n[00:16.30]機車後座的我 吹著風 逃離了平庸\n[00:22.70]這星球 天天有五十億人在錯過\n[00:28.00]多幸運 有妳一起看星星 在爭寵\n[00:33.00]這一刻 不再問為什麼\n[00:37.60]不再去猜測人和人 心和心 有什麼不同\n[00:43.80]一二三 牽著手 四五六 抬起頭\n[00:49.00]七八九 我們私奔到月球\n[00:54.00]讓雙腳 去騰空 讓我們 去感受\n[00:59.30]那無憂的真空 那月色純真的感動\n[01:07.00]當妳說 太聰明往往還是 會寂寞\n[01:12.00]我笑著 傾聽孤單終結後的靜默\n[01:17.50]看月亮像夜空的瞳孔\n[01:21.80]靜靜凝視你我 和我們擾攘的星球\n[01:28.00]靠近妳 怎麼突然兩個人 都詞窮\n[01:33.00]讓心跳 像是野火燎原般 的洶湧\n[01:38.50]這一刻 讓命運也沉默\n[01:43.00]讓腳尖劃過天和天 地和地 緣分的宇宙\n[01:49.00]123 牽著手 456 抬起頭\n[01:54.00]789 我們私奔到月球\n[01:59.00]讓雙腳去騰空 讓我們去感受\n[02:04.60]那無憂的真空 那月色純真的感動\n[02:12.00](間奏)\n[02:30.00]123 牽著手 456 抬起頭\n[02:36.00]789 我們私奔到月球\n[02:41.00]讓雙腳去騰空 讓我們去感受\n[02:46.80]那無憂的真空 那月色純真的感動\n[02:51.80]123 牽著手 456 抬起頭\n[02:57.00]789 我們私奔到月球\n[03:02.00]讓雙腳去騰空 讓我們去感受\n[03:07.00]那無憂的真空 那月色純真的感動"
    },
    {
        // 第 4 首: Nothing's Gonna Change
        cover: "Music/cover_nothing.jpg",
        lrc: "[00:00.00]Nothing's Gonna Change My Love For You\n[00:17.00]If I had to live my life without you near me\n[00:22.80]The days would all be empty\n[00:27.90]The nights would seem so long\n[00:31.80]With you I see forever oh so clearly\n[00:36.50]I might have been in love before\n[00:42.00]But it never felt this strong\n[00:45.60]Our dreams are young and we both know\n[00:49.00]They'll take us where we want to go\n[00:53.00]Hold me now, touch me now\n[00:56.00]I don't want to live without you\n[01:01.50]Nothing's gonna change my love for you\n[01:04.90]You oughta know by now how much I love you\n[01:09.00]One thing you can be sure of\n[01:12.00]I'll never ask for more than your love\n[01:15.20]Nothing's gonna change my love for you\n[01:19.00]You ought to know by now how much I love you\n[01:22.90]You'll only change my whole life through but\n[01:26.00]Nothing's gonna change my love for you\n[01:33.00]If the road ahead is not so easy\n[01:38.00]Our love will lead a way for us\n[01:43.00]Like a guiding star\n[01:47.00]I'll be there for you If you should need me\n[01:52.00]You don't have to change a thing\n[01:56.90]I love you just the way you are\n[02:00.80]So come with me and share the view\n[02:04.30]I'll help you see forever too\n[02:08.00]Hold me now, Touch me now\n[02:11.40]I don't want to live without you\n[02:16.80]Nothing's gonna change my love for you\n[02:20.20]You ought to know by now how much I love you\n[02:24.00]One thing you can be sure of\n[02:27.60]I'll never ask for more than your love\n[02:30.80]Nothing's gonna change my love for you\n[02:33.80]You ought to know by now how much I love you\n[02:38.30]You'll only change my whole life through but\n[02:41.00]Nothing's gonna change my love for you\n[02:45.00]Nothing's gonna change my love for you\n[02:48.00]You ought to know by now how much I love you\n[02:52.00]One thing you can be sure of\n[02:55.50]I'll never ask for more than your love\n[03:00.00]Oooh\n[03:13.00]Nothing's gonna change my love for you\n" +
            "[03:16.30]You ought to know by now how much I love you\n[03:20.00]You'll only change my whole life through but\n[03:23.20]Nothing's gonna change my love for you\n[03:27.00]Nothing's gonna change my love for you\n[03:30.00]You ought to know by now how much I love you\n[03:34.70]One thing you can be sure of\n[03:37.80]I'll never ask for more than your love\n[03:41.20]Nothing's gonna change my love for you\n[03:44.80]You ought to know by now how much I love you\n[03:48.00]You'll only change my whole life through but\n[03:52.00]Nothing's gonna change my love for you"
    },
    {
        // 第 5 首: Rhythm Of The Rain
        cover: "Music/cover_rhythm.jpg",
        lrc: "[00:00.00]Rhythm Of The Rain\n[00:12.80]Listen to the rhythm of the falling rain\n[00:17.00]Telling me just what a fool I've been\n[00:20.80]I wish that it would go and let me cry in vain\n[00:24.80]And let me be alone again\n[00:28.90]The only girl I care about has gone away\n[00:33.60]Looking for a brand new start\n[00:37.50]But little does she know that when she left that day\n[00:41.80]Along with her she took my heart\n[00:46.00]Rain please tell me now does that seem fair\n[00:50.00]For her to steal my heart away when she don't care\n[00:54.00]I can't love another when my heart's somewhere far away\n[01:02.50]The only girl I care about has gone away\n[01:07.00]Looking for a brand new start\n[01:10.70]But little does she know that when she left that day\n[01:15.00]Along with her she took my heart\n[01:18.80](Music)\n[01:36.00]Rain won't you tell her that I love her so\n[01:40.00]Please ask the sun to set her heart aglow\n[01:44.20]Rain in her heart and let the love we knew start to grow\n[01:52.50]Listen to the rhythm of the falling rain\n[01:56.70]Telling me just what a fool I've been\n[02:00.50]I wish that it would go and let me cry in vain\n[02:04.70]And let me be alone again\n[02:10.00]Oh, listen to the falling rain\n[02:14.00]Pitter patter, pitter patter\n[02:16.00]Ooh listen, listen to the falling rain\n[02:22.00]Pitter patter, pitter patter, ohh\n[02:26.00]Ooh listen, listen to the falling rain"
    },
    {
        // 第 6 首: 帶你去旅行
        cover: "Music/cover_travel.jpg",
        lrc: "[00:00.00]帶你去旅行 - 校長\n[00:18.00]今天妝令人特別著迷\n[00:20.80]Oh 我說 baby\n[00:22.50]出門前換上新的心情\n[00:25.00]Oh 我的 lady\n[00:26.80]你喜歡有小情緒 像晴天的烏云\n[00:35.00]頭髮長見識短的驚奇\n[00:37.60]表情豐富令人著迷\n[00:39.80]你的一切我都好奇像秘密\n[00:43.70]安全帶系好帶你去旅行 穿過風和雨\n[00:51.30]我想要帶你去浪漫的土耳其\n[00:55.50]然後一起去東京和巴黎\n[00:59.80]其實我特別喜歡邁阿密\n[01:04.00]和有黑人的洛杉磯\n[01:08.20]其實親愛的你不必太過驚奇\n[01:12.50]一起去繁華的上海和北京\n[01:16.70]還有雲南的大理保留著回憶\n[01:21.60]這樣才有意義\n[01:24.50](間奏)\n[01:42.50]今天妝令人特別著迷\n[01:45.00]Oh 我說 baby\n[01:46.80]出門前換上新的心情\n[01:49.00]Oh 我的 lady\n[01:51.00]你喜歡有小情緒 像晴天的烏云\n[01:59.40]頭髮長見識短的驚奇\n[02:01.80]表情豐富令人著迷\n[02:04.00]你的一切我都好奇像秘密\n[02:08.00]安全帶系好帶你去旅行 穿過風和雨\n[02:15.20]我想要帶你去浪漫的土耳其\n[02:19.80]然後一起去東京和巴黎\n[02:24.00]其實我特別喜歡邁阿密\n[02:28.90]和有黑人的洛杉磯\n[02:32.30]其實親愛的你不必太過驚奇\n[02:36.60]一起去繁華的上海和北京\n[02:40.70]還有云南的大理保留著回憶\n[02:45.80]這樣才有意義\n[02:48.80]我想要帶你去浪漫的土耳其\n[02:53.50]然後一起去東京和巴黎\n[02:57.40]其實我特別喜歡邁阿密\n[03:02.00]和有黑人的洛杉磯\n[03:06.00]其實親愛的你不必太過驚奇\n[03:10.00]一起去繁華的上海和北京\n[03:14.50]還有云南的大理保留著回憶\n[03:19.00]這樣才有意義\n[03:27.00]還有云南的大理保留著回憶"
    }
];

var currentLyrics = []; // 存放目前解析後的歌詞
var lineHeight = 25;    // 對應 CSS 的 li height

// --- 初始化設定 ---
// 一開始先給 Logo 加上動畫 class (預設是暫停狀態)
bottomLogo.classList.add("logo-rotate");
// 載入第一首歌的資訊
loadSongInfo(0);

// --- 取代原本的 changeMusicBtn ---
function changeMusicBtn(n) {
    var nextIndex;

    if (isRandom && n === 1) {
        // 如果開啟隨機，且是按下一首(或是自動切歌)，則隨機選一首
        // 確保不會隨機到同一首
        do {
            nextIndex = Math.floor(Math.random() * musicList.options.length);
        } while (nextIndex === musicList.selectedIndex && musicList.options.length > 1);
    } else {
        // 正常的順序切換
        var i = musicList.selectedIndex;
        nextIndex = i + n;

        // 循環列表保護
        if (nextIndex >= musicList.options.length) nextIndex = 0;
        if (nextIndex < 0) nextIndex = musicList.options.length - 1;
    }

    // 執行切換
    musicList.children[nextIndex].selected = true;
    myMusic.src = musicList.children[nextIndex].value;
    loadSongInfo(nextIndex);
    myMusic.onloadeddata = playMusic;
}

function changeMusic() {
    /* var musicList = event.target; */
    var i = musicList.selectedIndex;
    myMusic.src = musicList.children[i].value;
    loadSongInfo(i); // 切換封面與歌詞
    myMusic.onloadeddata = playMusic;
}

// --- 修改 loadSongInfo 函式 ---
function loadSongInfo(index) {
    // 1. 顯示專輯封面 (保留原邏輯)
    if (songData[index] && songData[index].cover) {
        albumCover.src = songData[index].cover;
    } else {
        albumCover.src = "";
    }

    // 2. 解析並顯示歌詞
    lyricsList.innerHTML = "";
    currentLyrics = [];
    lastLyricIndex = -1; // [重要] 換歌時重置歌詞索引紀錄
    lyricsList.style.transform = "translateY(0px)"; // 重置滾動

    if (songData[index] && songData[index].lrc) {
        currentLyrics = parseLyrics(songData[index].lrc);

        // [關鍵優化] 使用 Fragment
        var fragment = document.createDocumentFragment();

        for (var k = 0; k < currentLyrics.length; k++) {
            var li = document.createElement("li");
            li.innerText = currentLyrics[k].text;
            fragment.appendChild(li); // 先加到記憶體中的片段
        }

        // 最後再一次性加到網頁上，只需重繪一次
        lyricsList.appendChild(fragment);
    }
}

// --- 新增：歌詞解析器 ---
function parseLyrics(text) {
    var lines = text.split('\n');
    var result = [];
    for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        var parts = line.match(/\[(\d{2}):(\d{2}\.\d{2,3}|\d{2})\](.*)/);
        if (parts) {
            var time = parseInt(parts[1]) * 60 + parseFloat(parts[2]);
            result.push({ time: time, text: parts[3].trim() });
        }
    }
    return result;
}

function changeTime(t) {
    myMusic.currentTime += t;
}

//toggle   
function setmute() {
    myMusic.muted = !myMusic.muted;
}

/* function setmute(){
    if (myMusic.muted) {
        myMusic.muted = false;
    }else
        myMusic.muted = true;

}  */

volChangeByRangeBar();//設定初始音量
//用RangeBar調整音量
function volChangeByRangeBar() {
    myMusic.volume = volRangeBar.value / 100;//RangeBar的值丟到音樂音量
    volInfo.value = volRangeBar.value;//RangeBar的值丟到文字方塊
}

//用按鈕調整音量
function volChange(n) {
    //myMusic.volume += n;
    volRangeBar.value = parseInt(volRangeBar.value) + n;//RangeBar的值加減後丟到RangeBar
    volChangeByRangeBar();//1.RangeBar的值丟到音樂音量 2.RangeBar的值丟到文字方塊
    //volInfo.value = Math.floor(myMusic.volume * 100);

}
/* //音量調高
function volP(){
    myMusic.volume += 0.01;
    updateVolumeDisplay();
}
//音量調低
function volM(){
    myMusic.volume -= 0.01;
    updateVolumeDisplay();
} */


//時間格式轉換
function getTimeFormat(t) {
    var min = parseInt(t / 60);
    var sec = parseInt(t) % 60;
    /* var cTimeM = parseInt(myMusic.currentTime/60), cTimeS = parseInt(myMusic.currentTime) % 60
    var dTimeM = parseInt(myMusic.duration/60), dTimeS = parseInt(myMusic.duration)%60; */
    /* if(cTimeM < 10)
        cTimeM = "0"+ cTimeM; */
    min = min < 10 ? "0" + min : min;
    /* if(cTimeS < 10)
        cTimeS = "0"+ cTimeS; */
    sec = sec < 10 ? "0" + sec : sec;
    /* dTimeM = dTimeM < 10 ? "0"+ dTimeM : dTimeM;
    dTimeS = dTimeS < 10 ? "0"+ dTimeS : dTimeS; */
    return min + ":" + sec
}

function setProgressBar() {
    myMusic.currentTime = progressBar.value / 1000;
}

function getMusicTime() {
    musicTime.innerHTML = getTimeFormat(myMusic.currentTime) + "/" + getTimeFormat(myMusic.duration);

    progressBar.value = myMusic.currentTime * 1000;

    if (myMusic.ended) { // 使用 ended 屬性判斷比較準確
        if (isLoop) {
            // 如果是單曲循環，重頭播放
            myMusic.currentTime = 0;
            myMusic.play();
        } else {
            // 否則下一首 (隨機邏輯已經寫在 changeMusicBtn 裡了)
            changeMusicBtn(1);
        }
    }

    if (currentLyrics.length > 0) {
        var curTime = myMusic.currentTime;
        var activeIndex = -1;

        // 1. 找目前唱到哪一句 (這段邏輯不變，因為很快)
        for (var i = 0; i < currentLyrics.length; i++) {
            if (curTime >= currentLyrics[i].time) {
                activeIndex = i;
            } else {
                break;
            }
        }

        // 2. [關鍵優化] 只有當「歌詞行數改變」時，才去操作 DOM
        if (activeIndex !== lastLyricIndex) {
            var lis = lyricsList.children;

            // 移除上一句的 active (不需要迴圈清全部，只要清上一句)
            if (lastLyricIndex !== -1 && lis[lastLyricIndex]) {
                lis[lastLyricIndex].classList.remove("active");
            }

            // 設定新的 active
            if (activeIndex !== -1 && lis[activeIndex]) {
                lis[activeIndex].classList.add("active");

                // 計算滾動
                var containerH = 100;
                var offset = (activeIndex * lineHeight) - (containerH / 2) + (lineHeight / 2);
                if (offset < 0) offset = 0;
                lyricsList.style.transform = "translateY(-" + offset + "px)";
            }

            // 更新紀錄
            lastLyricIndex = activeIndex;
        }
    }

}
setInterval(getMusicTime, 100);

/* volInfo.value = Math.floor(myMusic.volume * 100);//音量值丟到文字方塊
volRangeBar.value = volInfo.value;//文字方塊音量值丟到RangeBar
*/
function ProgressInitial() {
    progressBar.max = myMusic.duration * 1000;
}

/* var combine=document.getElementById("combine"); */
function playMusic() {
    if (!isAudioInited) {
        initAudioVisualizer();
        isAudioInited
            = true;
    }
    //1.播放音樂
    myMusic.play();
    //2.字變成暫停
    /* event.target.innerHTML=";";
    //3.onclick屬性的值變成pauseMusic()
    event.target.onclick=pauseMusic;*/
    btnChange(";", pauseMusic);
    ProgressInitial();
    bottomLogo.classList.add("logo-running");

}
function pauseMusic() {
    //1.暫停音樂        
    myMusic.pause();
    //2.字變成播放
    /* event.target.innerHTML="4";
    //3.onclick屬性的值變成playMusic()
    event.target.onclick=playMusic;*/
    btnChange("4", playMusic);
    bottomLogo.classList.remove("logo-running");
}

/* function button(){
    if(myMusic.paused){
        myMusic.play();
        combine.innerHTML="暫停";
    }else{
        myMusic.pause();
        combine.innerHTML="播放";
    }
} */


//停止音樂 進度條歸零
function stopMusic() {
    pauseMusic();
    myMusic.currentTime = 0;
}

function btnChange(btnIcon, myFunc) {
    btnPlay.innerHTML = btnIcon;
    btnPlay.onclick = myFunc;
}

// 初始化 Web Audio API 和視覺化分析器
function initAudioVisualizer() {
    // 建立音頻上下文 (相容性寫法)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    // 建立分析器節點
    analyser = audioCtx.createAnalyser();
    // 將分析器的 FFT 大小設定為 256 (這決定了會有多少條頻譜線，數值越大力解析度越高但效能消耗越大)
    analyser.fftSize = 256;

    // 獲取音頻來源 (從我們的 myMusic audio 標籤)
    var source = audioCtx.createMediaElementSource(myMusic);
    // 連接路徑：來源 -> 分析器 -> 輸出設備(喇叭)
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    // 設定資料緩衝區長度
    bufferLength = analyser.frequencyBinCount;
    // 建立一個陣列來接收分析後的數據 (頻率資料)
    dataArray = new Uint8Array(bufferLength);

    // 開始繪圖循環
    drawVisualizer();
}

// 繪製視覺化頻譜動畫

function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);

    analyser.getByteFrequencyData(dataArray);

    var width = canvas.width;   // 快取寬度
    var height = canvas.height; // 快取高度

    canvasCtx.clearRect(0, 0, width, height);

    // 預先計算好條寬，避免在迴圈裡重複除法
    var barWidth = (width / bufferLength) * 2.5;
    var barHeight;
    var x = 0;

    for (var i = 0; i < bufferLength; i++) {
        // 使用位元運算子 (Bitwise OR) 取整數，通常比 Math.floor 快一點點 (但在這裡不是瓶頸，原本寫法也OK)
        var val = dataArray[i];

        // 簡單的乘法比除法快：預先算好 scale factor (height / 255)
        // 這裡維持你原本的邏輯，稍微整理一下
        barHeight = (val / 255) * height;

        // [微調] 顏色字串組裝是比較慢的動作
        // 如果想要極致效能，可以用單一顏色，移到迴圈外
        // 但為了美觀保留你的漸層，這裡這樣寫是可以的
        // 讓紅色 (R) 的數值隨著 barHeight (音量高度) 變化
        // 音量越高，顏色越紅
        canvasCtx.fillStyle = 'rgb(' + (barHeight + 100) + ', 100, 120)';

        canvasCtx.fillRect(x, height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
    }
}

// 1. 切換隨機播放
function toggleRandom() {
    isRandom = !isRandom;
    var btn = document.getElementById("btnRandom");
    if (isRandom) {
        btn.style.color = "#e74c3c"; // 開啟時變紅色
        btn.style.textShadow = "0 0 5px #e74c3c"; // 加發光效果
    } else {
        btn.style.color = "white";   // 關閉時變回白色
        btn.style.textShadow = "none";
    }
}

// 1. 切換隨機播放 (互斥邏輯：開啟隨機時，強制關閉循環)
function toggleRandom() {
    isRandom = !isRandom;
    var btnRandom = document.getElementById("btnRandom");
    var btnLoop = document.getElementById("btnLoop"); // 取得循環按鈕

    if (isRandom) {
        // --- 開啟隨機 ---
        btnRandom.style.color = "#e74c3c";
        btnRandom.style.textShadow = "0 0 5px #e74c3c";

        // [修正 bug] 強制關閉單曲循環
        if (isLoop) {
            isLoop = false;
            btnLoop.style.color = "white";
            btnLoop.style.textShadow = "none";
        }
    } else {
        // --- 關閉隨機 ---
        btnRandom.style.color = "white";
        btnRandom.style.textShadow = "none";
    }
}

// 2. 切換單曲循環 (互斥邏輯：開啟循環時，強制關閉隨機)
function toggleLoop() {
    isLoop = !isLoop;
    var btnLoop = document.getElementById("btnLoop");
    var btnRandom = document.getElementById("btnRandom"); // 取得隨機按鈕

    if (isLoop) {
        // --- 開啟循環 ---
        btnLoop.style.color = "#e74c3c";
        btnLoop.style.textShadow = "0 0 5px #e74c3c";

        // [修正 bug] 強制關閉隨機播放
        if (isRandom) {
            isRandom = false;
            btnRandom.style.color = "white";
            btnRandom.style.textShadow = "none";
        }
    } else {
        // --- 關閉循環 ---
        btnLoop.style.color = "white";
        btnLoop.style.textShadow = "none";
    }
}

// 使用下拉選單調整速度
function changeSpeed() {
    var speedList = document.getElementById("speedList");

    // 直接讀取選單的值 (value) 並設定給音樂
    myMusic.playbackRate = parseFloat(speedList.value);

    // 選用功能：可以在 Console 印出確認
    // console.log("目前速度：" + myMusic.playbackRate);
}
