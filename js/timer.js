class Timer {
  constructor() {
    this.startTime = null;
    this.elapsedTime = 0;
    this.interval = null;
    this.isRunning = false;
  }

  start() {
    if (!this.isRunning) {
      this.startTime = Date.now() - this.elapsedTime;
      this.interval = setInterval(() => {
        this.elapsedTime = Date.now() - this.startTime;
        this.onTick(this.getFormattedTime());
      }, 1000);
      this.isRunning = true;
    }
  }

  stop() {
    if (this.isRunning) {
      clearInterval(this.interval);
      this.isRunning = false;
    }
  }

  reset() {
    this.stop();
    this.elapsedTime = 0;
    this.startTime = null;
    this.onTick(this.getFormattedTime());
  }

  getFormattedTime() {
    const totalSeconds = Math.floor(this.elapsedTime / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  getElapsedTime() {
    return this.elapsedTime;
  }

  setElapsedTime(milliseconds) {
    this.elapsedTime = milliseconds;
    if (this.isRunning) {
      this.startTime = Date.now() - this.elapsedTime;
    }
  }

  onTick(formattedTime) {
    // Override this method to handle timer updates
    console.log(formattedTime);
  }
}
