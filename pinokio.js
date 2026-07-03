module.exports = {
  title: "حامی شبکه ماسو (Masu Network Local)",
  description: "نسخه کاملاً لوکال و آفلاین سامانه مشاوره امن و اضطراری قربانیان خشونت خانگی شبکه ماسو",
  icon: "icon.png",
  menu: async (kernel) => {
    let installed = await kernel.exists("node_modules");
    if (installed) {
      let running = await kernel.running("start.json");
      if (running) {
        return [
          { icon: "fa-solid fa-power-off", text: "توقف سرور", href: "stop.json" },
          { icon: "fa-solid fa-external-link", text: "باز کردن سامانه امن", href: "http://localhost:3000", target: "_blank" }
        ];
      } else {
        return [
          { icon: "fa-solid fa-play", text: "شروع سرور محلی", href: "start.json" },
          { icon: "fa-solid fa-rotate", text: "بروزرسانی هسته", href: "update.json" },
          { icon: "fa-solid fa-trash", text: "پاکسازی و نصب مجدد", href: "reset.json" }
        ];
      }
    } else {
      return [
        { icon: "fa-solid fa-plug", text: "نصب پیش‌نیازها و راه‌اندازی اولیه", href: "install.json" }
      ];
    }
  }
};
