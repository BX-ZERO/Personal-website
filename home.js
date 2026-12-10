/* ==========================================================
   首页信息
   这个文件可以直接手改，也可以用 在首页的主页信息编辑里改后保存

   entries 里是手写的条目（工具上线、杂事），动态会从 moments.js 自动并进来。
   kind 取值：post（动态，自动的） / tool（工具） / note（随手记）
   ========================================================== */

window.BX_HOME = {
  "title": "BXZERO",
  "intro": [
    "写代码，做小工具，偶尔记录一点过程。",
    "这里是入口，不是简历。"
  ],
  "stats": [
    {
      "num": "03",
      "label": "项目"
    },
    {
      "num": "01",
      "label": "工具箱"
    }
  ],
  "tools": [
    {
      "cn": "明日方舟活动代币计算器",
      "en": "arknights-event-calc",
      "desc": "",
      "href": "https://calc.bxzero.cn/",
      "tag": "CALCULATOR"
    },
    {
      "cn": "部落冲突通知助手",
      "en": "coc-notify",
      "desc": "",
      "href": "https://coc.bxzero.cn/",
      "tag": "NOTIFY"
    },
    {
      "cn": "错题复习",
      "en": "quiz-review",
      "desc": "",
      "href": "https://quiz.bxzero.cn/",
      "tag": "WEB TOOL"
    },
    {
      "cn": "背单词",
      "en": "bx-vocabulary",
      "desc": "",
      "href": "https://bx-zero.github.io/bx-vocabulary/",
      "tag": "TOOL"
    }
  ],
  "music": {
    "volume": 0.5,
    "tracks": [
      {
        "title": "Going 4 Gold",
        "src": "music/1795066151432-diaanm.mp3"
      },
      {
        "title": "Misty Memory (Day Version)",
        "src": "music/1795003004542-5bi6bt.m4a"
      },
      {
        "title": "直到大地变成一颗酸橙",
        "src": "music/1795003037497-pg3bae.m4a"
      },
      {
        "title": "KNOW MY NAME",
        "src": "music/know-my-name.mp3"
      }
    ]
  },
  "slab": {
    "home": {
      "en": "INFORMATION",
      "cn": "情报"
    },
    "tools": {
      "en": "AVAILABLE",
      "cn": "可用"
    }
  },
  "entries": [
    {
      "date": "2026-12-10",
      "kind": "tool",
      "title": "背单词",
      "desc": "byd墨墨手机端怎么没有《雅思词汇真经》啊，还得在网页端弄，直接请出大肥鱼。",
      "href": "https://bx-zero.github.io/bx-vocabulary/"
    },
    {
      "date": "2026-11-19",
      "kind": "note",
      "title": "斥巨资买了个域名",
      "desc": "bxzero.cn，我了一分钱没给我优惠啊阿里云",
      "href": ""
    },
    {
      "date": "2026-11-17",
      "kind": "note",
      "title": "coc-notify更新至v1.0.7",
      "desc": "官方动作太快了，刚出资讯马上就在夯木节结束更新19本了，这谁追的上这更新速度😅",
      "href": ""
    },
    {
      "date": "2026-11-15",
      "kind": "tool",
      "title": "错题复习工具",
      "desc": "在备考安全员，刷题的微信小程序太垃圾了，让DSH搓了一个",
      "href": "https://quiz.bxzero.cn/"
    },
    {
      "date": "2026-11-05",
      "kind": "tool",
      "title": "明日方舟活动代币计算器",
      "desc": "全网没找到能用的活动代币计算器，让DSH搓了一个",
      "href": "https://calc.bxzero.cn/"
    },
    {
      "date": "2026-11-12",
      "kind": "tool",
      "title": "部落冲突升级通知助手",
      "desc": "微信小程序那个要反复增加订阅也太烦了，借助CF能一直通知了",
      "href": "https://coc.bxzero.cn/"
    }
  ]
};
