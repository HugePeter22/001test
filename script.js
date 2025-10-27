// 闹钟应用
class AlarmClock {
    constructor() {
        this.alarms = [];
        this.currentAlarmAudio = null;
        this.init();
    }

    init() {
        // 初始化元素
        this.currentTimeEl = document.getElementById('currentTime');
        this.currentDateEl = document.getElementById('currentDate');
        this.alarmHourInput = document.getElementById('alarmHour');
        this.alarmMinuteInput = document.getElementById('alarmMinute');
        this.setAlarmBtn = document.getElementById('setAlarm');
        this.alarmItemsEl = document.getElementById('alarmItems');
        this.alarmModal = document.getElementById('alarmModal');
        this.stopAlarmBtn = document.getElementById('stopAlarm');

        // 从本地存储加载闹钟
        this.loadAlarms();

        // 绑定事件
        this.setAlarmBtn.addEventListener('click', () => this.addAlarm());
        this.stopAlarmBtn.addEventListener('click', () => this.stopAlarm());

        // 启动时钟
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);

        // 每秒检查闹钟
        setInterval(() => this.checkAlarms(), 1000);
    }

    // 更新当前时间显示
    updateTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');

        this.currentTimeEl.textContent = `${hours}:${minutes}:${seconds}`;

        // 更新日期
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        const weekday = weekdays[now.getDay()];

        this.currentDateEl.textContent = `${year}年${month}月${day}日 ${weekday}`;
    }

    // 添加闹钟
    addAlarm() {
        const hour = parseInt(this.alarmHourInput.value);
        const minute = parseInt(this.alarmMinuteInput.value);

        // 验证输入
        if (isNaN(hour) || isNaN(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
            alert('请输入有效的时间（时：0-23，分：0-59）');
            return;
        }

        // 创建闹钟对象
        const alarm = {
            id: Date.now(),
            hour: hour,
            minute: minute,
            enabled: true,
            triggered: false
        };

        this.alarms.push(alarm);
        this.saveAlarms();
        this.renderAlarms();

        // 提示用户
        alert(`闹钟已设置：${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
    }

    // 删除闹钟
    deleteAlarm(id) {
        this.alarms = this.alarms.filter(alarm => alarm.id !== id);
        this.saveAlarms();
        this.renderAlarms();
    }

    // 切换闹钟启用状态
    toggleAlarm(id) {
        const alarm = this.alarms.find(a => a.id === id);
        if (alarm) {
            alarm.enabled = !alarm.enabled;
            alarm.triggered = false; // 重置触发状态
            this.saveAlarms();
            this.renderAlarms();
        }
    }

    // 渲染闹钟列表
    renderAlarms() {
        if (this.alarms.length === 0) {
            this.alarmItemsEl.innerHTML = '<p class="no-alarms">暂无闹钟</p>';
            return;
        }

        this.alarmItemsEl.innerHTML = this.alarms
            .sort((a, b) => {
                if (a.hour !== b.hour) return a.hour - b.hour;
                return a.minute - b.minute;
            })
            .map(alarm => `
                <div class="alarm-item ${alarm.enabled ? '' : 'disabled'}">
                    <div class="alarm-time">
                        ${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}
                    </div>
                    <div class="alarm-controls">
                        <button class="btn-toggle ${alarm.enabled ? 'btn-enabled' : 'btn-disabled'}"
                                onclick="alarmClock.toggleAlarm(${alarm.id})">
                            ${alarm.enabled ? '已启用' : '已禁用'}
                        </button>
                        <button class="btn-delete" onclick="alarmClock.deleteAlarm(${alarm.id})">
                            删除
                        </button>
                    </div>
                </div>
            `).join('');
    }

    // 检查闹钟
    checkAlarms() {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentSecond = now.getSeconds();

        this.alarms.forEach(alarm => {
            if (alarm.enabled &&
                alarm.hour === currentHour &&
                alarm.minute === currentMinute &&
                currentSecond === 0 &&
                !alarm.triggered) {

                alarm.triggered = true;
                this.triggerAlarm(alarm);
            }

            // 重置触发状态（当时间过了这一分钟后）
            if (alarm.triggered &&
                (alarm.hour !== currentHour || alarm.minute !== currentMinute)) {
                alarm.triggered = false;
            }
        });
    }

    // 触发闹钟
    triggerAlarm(alarm) {
        // 显示模态框
        this.alarmModal.style.display = 'flex';
        this.alarmModal.querySelector('.alarm-time-display').textContent =
            `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}`;

        // 播放声音（使用Web Audio API生成简单的蜂鸣声）
        this.playAlarmSound();
    }

    // 播放闹钟声音
    playAlarmSound() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        const playBeep = () => {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        };

        // 重复播放蜂鸣声
        this.currentAlarmAudio = setInterval(playBeep, 1000);
        playBeep(); // 立即播放一次
    }

    // 停止闹钟
    stopAlarm() {
        this.alarmModal.style.display = 'none';
        if (this.currentAlarmAudio) {
            clearInterval(this.currentAlarmAudio);
            this.currentAlarmAudio = null;
        }
    }

    // 保存闹钟到本地存储
    saveAlarms() {
        localStorage.setItem('alarms', JSON.stringify(this.alarms));
    }

    // 从本地存储加载闹钟
    loadAlarms() {
        const saved = localStorage.getItem('alarms');
        if (saved) {
            this.alarms = JSON.parse(saved);
            this.renderAlarms();
        }
    }
}

// 初始化闹钟应用
let alarmClock;
document.addEventListener('DOMContentLoaded', () => {
    alarmClock = new AlarmClock();
});
