# JHSPRACELY 收纳好物店

一个纯静态的电商独立站（收纳品类），品牌口号「品质生活，从这里开始」。

## 文件说明

| 文件 | 作用 |
|------|------|
| `index.html` | 首页（Hero + 分类 + 热门商品） |
| `products.html` | 商品列表页（分类筛选 + 排序） |
| `product.html` | 商品详情页（通过 `?id=` 打开） |
| `cart.html` | 购物车 |
| `checkout.html` | 结算页（演示下单） |
| `style.css` | 全部样式 |
| `products.js` | **商品数据（改这里）** |
| `app.js` | 购物车和页面渲染逻辑 |

## 本地预览

直接双击 `index.html` 用浏览器打开即可（无需安装任何环境）。

## 怎么改商品

打开 `products.js`，复制一段现有商品，改成你自己的即可：

```js
{
  id: 13,                      // 唯一编号，别重复
  name: "你的商品名",
  category: "clothing",        // 分类：clothing/desk/kitchen/beauty/bathroom
  price: 29.9,                 // 现价
  originalPrice: 39.9,         // 原价（可留空 "" 表示不打折）
  emoji: "🧺",                  // 占位图标
  colors: ["#e8d5c0", "#c9a98a"], // 占位背景色（两张接近的颜色）
  image: "",                   // 有真实图片时填路径，如 "images/box1.jpg"
  tag: "热卖",                  // 角标：热卖/新品，留空 "" 不显示
  rating: 4.8,                 // 评分
  sales: 100,                  // 销量
  description: "商品描述……",
  features: ["卖点1", "卖点2", "卖点3"],
},
```

换真实图片：建一个 `images/` 文件夹放图，然后把 `image` 字段填成 `"images/xxx.jpg"`。

## 免费部署上线（绑定 jhspracely.com）

1. 注册 [Vercel](https://vercel.com)（用 GitHub 账号登录最方便）。
2. 把本项目推到一个 GitHub 仓库。
3. 在 Vercel 点 **Add New → Project**，导入该仓库，直接 Deploy（无需任何配置，它是纯静态站）。
4. 部署成功后，在 Vercel 项目 **Settings → Domains** 里添加 `jhspracely.com`（以及 `www.jhspracely.com`）。
5. 回到你的域名服务商（GoDaddy）DNS 设置里，按 Vercel 提示添加一条 `CNAME` 记录，把域名指向 Vercel 给你的地址（如 `xxx.vercel.app`）。
6. 等 DNS 生效（几分钟到几小时），网站就会通过你的域名访问。

## 关于收款（重要）

当前结算页是**演示**，只展示下单流程，不会真的收钱。要真实收款，需要接入支付：

- **国内收款**：用 [PayJS](https://payjs.cn) 或 [虎皮椒](https://www.xunhupay.com)（微信/支付宝），注册后拿到商户号，替换 `app.js` 里 `submitOrder()` 的提交逻辑。
- **国际收款**：用 Stripe 或 PayPal，适合海外客户。

接入支付需要一点后端/云函数，等你网站其他部分满意了，我再帮你接。
