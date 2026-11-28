# 国标麻将 · 切牌实验室

支持和牌算番、听牌查询与切牌分析的国标麻将工具。

**[在线使用](https://bilibilitdasc.github.io/gpt-mcr-calculator/)**

## 功能

- **和牌**：指定和牌张，查看自摸、点和及各项偶然条件下的番数与番种。
- **听牌**：枚举和牌张，显示剩余枚数及不同条件下的算番结果。
- **切牌**：比较每种切牌后的听牌情况，只显示能够听牌的方案。
- 支持吃、碰、明杠、暗杠，以及圈风、门风、花牌和其他已见牌。
- 点击切牌可进入听牌分析，点击和牌张可进入和牌分析。
- 支持手牌本地保存和分析结果 JSON 导出。

所有计算均在浏览器本地完成，手牌不上传服务器。

## 使用说明

1. 选择和牌、听牌或切牌模式。
2. 点击麻将牌录入手牌，或使用简写录入，例如 `123m123p123789sEE`。
3. 按需添加副露、已见牌和其他条件。
4. 点击分析，查看结果。

简写中，`m` / `p` / `s` 分别表示万、筒、条；
`E S W N C F P` 分别表示东、南、西、北、中、发、白。

## 计算口径

- 8 番起和不含花牌；不足 8 番的结果仍会显示。
- 偶然条件分别重新算番，不直接叠加番数。
- 杠上开花仅在和牌模式中开放，且要求已录入杠。
- 剩余枚数是根据已知牌计算的未知枚数上界，不等于实际牌墙余量。
- 不计算向听数，也不提供防守或最优切牌策略建议。
- 尚未对全部国标规则争议口径作穷尽验证，结果仅供参考。

## 开发与验证

使用 JavaScript 和 Web Worker 实现，通过 GitHub Pages 静态部署。

安装依赖、构建并运行测试：

    npm ci
    npm run build
    npm test
    node scripts/check-fixtures.mjs

已通过 13 项应用回归测试及 6,785 例独立参考总番对照。
更多实现及验证细节见 [TECHNICAL.md](TECHNICAL.md)。

## 致谢与第三方许可

- 算番核心：[gb-mahjong-js](https://github.com/tziakcha-stats/gb-mahjong-js)，MIT 许可。
- 上游算番库：[GB-Mahjong](https://github.com/zheng-fan/GB-Mahjong)，MIT 许可。
- 麻将牌图：[FluffyStuff / riichi-mahjong-tiles](https://github.com/FluffyStuff/riichi-mahjong-tiles)，CC0。
- 独立验证参考：[Chinese-Standard-Mahjong](https://github.com/ailab-pku/Chinese-Standard-Mahjong)。

算番库许可全文见 [ENGINE-LICENSE.txt](docs/ENGINE-LICENSE.txt)，
牌图许可见 [LICENSE.md](docs/tiles/LICENSE.md)。

本项目借助 ChatGPT 辅助开发。
