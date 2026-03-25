// Toast notification system
class Toast {
  static show(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div')
    toast.className = `toast toast-${type}`
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.parentElement.remove()">✕</button>
      </div>
    `

    // Create styles if not already present
    if (!document.getElementById('toast-styles')) {
      const style = document.createElement('style')
      style.id = 'toast-styles'
      style.innerHTML = `
        .toast {
          position: fixed;
          bottom: 20px;
          right: 20px;
          max-width: 400px;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 9999;
          animation: slideIn 0.3s ease-in-out;
        }

        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(400px);
            opacity: 0;
          }
        }

        .toast.remove {
          animation: slideOut 0.3s ease-in-out forwards;
        }

        .toast-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .toast-message {
          flex: 1;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          font-weight: 500;
        }

        .toast-close {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          font-size: 18px;
          padding: 0;
          opacity: 0.7;
          transition: opacity 0.2s;
        }

        .toast-close:hover {
          opacity: 1;
        }

        .toast-success {
          background-color: #82ff99;
          color: #004c1d;
          border-left: 4px solid #006a2c;
        }

        .toast-error {
          background-color: #fb5151;
          color: #ffefee;
          border-left: 4px solid #b31b25;
        }

        .toast-warning {
          background-color: #ffc69a;
          color: #6f3a00;
          border-left: 4px solid #8c4a00;
        }

        .toast-info {
          background-color: #76eef9;
          color: #004347;
          border-left: 4px solid #00666c;
        }
      `
      document.head.appendChild(style)
    }

    document.body.appendChild(toast)

    if (duration > 0) {
      setTimeout(() => {
        toast.classList.add('remove')
        setTimeout(() => toast.remove(), 300)
      }, duration)
    }

    return toast
  }

  static success(message, duration = 3000) {
    return this.show(message, 'success', duration)
  }

  static error(message, duration = 4000) {
    return this.show(message, 'error', duration)
  }

  static warning(message, duration = 3500) {
    return this.show(message, 'warning', duration)
  }

  static info(message, duration = 3000) {
    return this.show(message, 'info', duration)
  }
}

export default Toast
