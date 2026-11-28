# 国标麻将 · 切牌实验室

浏览器本地运行的和牌、听牌与切牌分析工具。真实麻将牌图采用 FluffyStuff/riichi-mahjong-tiles（CC0）。切牌结果只显示听牌方案；点击切牌进入听牌、点击和牌张进入和牌，支持逐层返回。支持14有效张逐种切牌，13有效张直接听牌；吃碰明暗杠；圈风、门风、花牌；牌河和他家明牌；各合法偶然条件的重新算番。手牌保存在当前浏览器，不上传服务器。

## 运行

```
npm ci
npm run build
npm test
node scripts/check-fixtures.mjs
```

以任意静态服务器提供 docs/（Web Worker 需要 HTTP，不直接双击 file://）。

## 计分与限制

- 算番依赖 gb-mahjong-js 2.2.1，MIT；许可附于 docs/ENGINE-LICENSE.txt。
- scripts/patch-gb-mahjong.mjs 修正一色四节高第四个刻子的连续性判断、特殊牌型妙手回春错误恢复自摸的问题。补丁可重复执行。
- 每个条件独立枚举拆分并算番，8番起和不含花牌。
- 明牌三张自动按绝张计算。未亮明三张的绝张分支属于假设：需要三张全被亮明；自己的立牌还有同张则不可绝张。
- 抢杠只枚举他家加杠的常规情形，不能与末张或和绝张叠计。已知任何一张和牌同张被占用则不列抢杠。
- 杠上开花仅在和牌模式中列出，且要求当前牌面已有杠；听牌与切牌模式不枚举杠上开花及其组合。
- 剩余枚数是未知牌上界，不是实际牌墙；未知他家暗手未被扣除。没有剩余枚数的牌只保留牌型参考。
- 未听牌方案不继续算向听数；不作防守或最优策略推荐。
- 不逐一列出并列最优拆分。规则争议口径尚未穷尽验证。

## 验证

13 项应用回归测试；6,785 例随机合法牌型与条件的总番，与 ailab-pku/Chinese-Standard-Mahjong 所附 Jeff Wang 算番核心独立对照一致（修复上述特殊牌型问题后）。测试覆盖吃碰杠、不同风位、荣和、自摸及可成立的偶然条件。确定性输入和独立参考番种/总番保存在 scripts/reference-fixture.json；可离线重验，不要求安装 C++。

独立参考源：https://github.com/ailab-pku/Chinese-Standard-Mahjong/tree/master/fan-calculator-usage/ChineseOfficialMahjongHelper/Classes/mahjong-algorithm

要重生成对照数据，将 scripts/reference.cpp 与该目录 fan_calculator.cpp、stringify.cpp、shanten.cpp 编译，然后运行 `node scripts/differential.mjs /absolute/path/to/reference`。
