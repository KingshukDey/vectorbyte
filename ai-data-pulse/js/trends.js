/**
 * SYNAPSE / VECTORBYTE AI & DATA PULSE - TREND VELOCITY RADAR
 * Animated Canvas visualization tracking real-time keyword velocity & network connections
 */

export class TrendsVisualizer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.nodes = [];
    this.animationId = null;
    
    this.topics = [
      { name: 'Agentic RAG', size: 18, speed: 0.4 },
      { name: 'DeepSeek-V3', size: 22, speed: 0.5 },
      { name: 'FlashAttention-3', size: 16, speed: 0.3 },
      { name: 'Llama 3.3', size: 20, speed: 0.4 },
      { name: 'Data Mesh', size: 15, speed: 0.3 },
      { name: 'FP8 Diffusion', size: 17, speed: 0.5 },
      { name: 'Vector DBs', size: 14, speed: 0.4 },
      { name: 'MLOps Pipelines', size: 16, speed: 0.3 }
    ];

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    
    const width = this.canvas.width;
    const height = this.canvas.height;

    this.nodes = this.topics.map(t => ({
      ...t,
      x: Math.random() * (width - 100) + 50,
      y: Math.random() * (height - 60) + 30,
      vx: (Math.random() - 0.5) * t.speed,
      vy: (Math.random() - 0.5) * t.speed
    }));

    this.animate();
  }

  resize() {
    if (!this.canvas || !this.canvas.parentElement) return;
    this.canvas.width = this.canvas.parentElement.clientWidth;
    this.canvas.height = this.canvas.parentElement.clientHeight || 220;
  }

  animate() {
    if (!this.ctx) return;
    const width = this.canvas.width;
    const height = this.canvas.height;

    this.ctx.clearRect(0, 0, width, height);

    // Draw background grid lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    this.ctx.lineWidth = 1;
    for (let x = 0; x < width; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
    }
    for (let y = 0; y < height; y += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(width, y);
      this.ctx.stroke();
    }

    // Connect node lines
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dx = this.nodes[i].x - this.nodes[j].x;
        const dy = this.nodes[i].y - this.nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 180) {
          const alpha = (1 - dist / 180) * 0.25;
          this.ctx.strokeStyle = `rgba(0, 243, 255, ${alpha})`;
          this.ctx.lineWidth = 1;
          this.ctx.beginPath();
          this.ctx.moveTo(this.nodes[i].x, this.nodes[i].y);
          this.ctx.lineTo(this.nodes[j].x, this.nodes[j].y);
          this.ctx.stroke();
        }
      }
    }

    // Draw nodes & labels
    this.nodes.forEach(node => {
      // Update position
      node.x += node.vx;
      node.y += node.vy;

      if (node.x < 40 || node.x > width - 40) node.vx *= -1;
      if (node.y < 30 || node.y > height - 30) node.vy *= -1;

      // Glow dot
      this.ctx.shadowColor = 'rgba(0, 243, 255, 0.8)';
      this.ctx.shadowBlur = 10;
      this.ctx.fillStyle = '#00f3ff';
      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
      this.ctx.fill();

      // Reset shadow
      this.ctx.shadowBlur = 0;

      // Label text
      this.ctx.font = '12px "JetBrains Mono", monospace';
      this.ctx.fillStyle = '#e0f2fe';
      this.ctx.fillText(node.name, node.x + 8, node.y + 4);
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  destroy() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }
}
