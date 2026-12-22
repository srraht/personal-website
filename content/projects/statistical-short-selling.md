---
title: Statistical Short Selling
subtitle: MACHINE LEARNING FOR FINANCE, FALL 2026
dek: I built the stock-ranking model and portfolio engine for a long/short fund that led the class in return, Sharpe ratio, and drawdown. Did the short book deliver the edge I expected?
---

Sharpe Shooters earned **+1.31%** while our S&P 500 benchmark lost **2.97%**. Among five funds in Duke’s Machine Learning for Finance competition, we posted the **highest return, highest Sharpe ratio (0.62), and smallest maximum drawdown (−4.05%)**. Turnover cost us first place by 0.01 points.

On a team of three, I designed the strategy, built the point-in-time equity dataset, tested 76 strategy variants, and wrote the portfolio construction code we used for both historical simulations and weekly submissions. We traded from September 21 through December 2, 2026.

## The strategy

I wanted to test whether short-sale constraints make overpricing more persistent among volatile, unprofitable companies. When investors disagree about a stock and borrowing shares is costly, optimistic investors can have disproportionate influence on its price. My prediction was that the weakest stocks in each industry would underperform enough to generate most of the fund’s stock-selection alpha.

### Scoring the stocks

Each week I ranked roughly 1,550 U.S. stocks with market capitalizations above $2 billion on three characteristics.

- **Momentum:** cumulative return over the trailing 12 months, excluding the most recent four weeks to reduce exposure to short-term reversals.
- **Volatility:** standard deviation of weekly returns over the trailing 52 weeks.
- **Profitability:** trailing four-quarter gross profit divided by total assets.

I combined the cross-sectional ranks with equal weights using `rank(momentum) − rank(volatility) + rank(profitability)`. Ranking bounded the influence of extreme observations. I then subtracted each stock’s GICS industry-group median score and ranked the adjusted scores across the universe. That last step let a stock qualify for the long book even if its entire industry scored poorly on the raw signals.

### Deciding when to trade

I used separate entry and exit thresholds to limit turnover. The model opened longs above the 95th percentile and shorts below the 5th. It closed longs at or below the 60th percentile and shorts at or above the 40th. A short that moved from the 4th to the 6th percentile stayed in the book, even though the model would no longer initiate it.

### Controlling the risk

The short book concentrated exposure to volatile stocks by design. A broad rally in those names could overwhelm the return from individual stock selection. I addressed that risk in four steps.

1. **Size positions by inverse volatility.** I fixed each stock’s volatility estimate at entry to avoid trading on weekly changes in estimated risk. I capped each position at 2% of net asset value (NAV).
2. **Equalize risk across books.** I scaled the long and short books to the same estimated volatility. The riskier short book therefore carried less dollar exposure.
3. **Neutralize common factors.** I ran principal component analysis (PCA) on 104 weeks of standardized stock returns and converted the loadings back to return units. I minimized the change in holdings, weighted by position size, subject to zero exposure to components 2–5, the 2% cap, and no position changing sign.
4. **Target market beta.** I used IVV, an S&P 500 ETF, to bring estimated portfolio beta to 0.25. I rebalanced the overlay only when its target weight moved by more than five percentage points.

I used the same `strategy.step` function to generate historical weights and live orders. That let me isolate the effect of each construction decision by rerunning the portfolio with one layer disabled.

## The research behind it

I screened ten published return predictors using weekly Fama–MacBeth regressions. I required an absolute t-statistic of at least 2.5 for next-week returns and a week-to-week rank autocorrelation of at least 0.90. The second threshold ruled out signals whose rankings changed too quickly to trade efficiently. Three passed.

- **Momentum.** Jegadeesh and Titman (1993) documented return persistence among recent winners and losers. Daniel and Moskowitz (2016) identified a risk particularly relevant to my shorts, when recent losers rebound sharply after a market decline.
- **Volatility.** Ang, Hodrick, Xing, and Zhang (2006) documented low subsequent returns among stocks with high idiosyncratic volatility. I tested a related measure using total weekly return volatility.
- **Profitability.** Novy-Marx (2013) found that gross profits scaled by assets had predictive power comparable to book-to-market.

Miller (1977) motivated the short-sale constraint hypothesis. Stambaugh, Yu, and Yuan (2012, 2015) gave me a testable implication for attribution. If limits to arbitrage drive the anomaly, the short leg should contribute more alpha than the long leg. I followed Asness, Porter, and Stevens (2000) in separating within-industry variation from differences across industries.

## How I tested it

### Building a point-in-time universe

Restricting the backtest to surviving companies would have inflated estimated annual returns by roughly 1.4 percentage points. I rebuilt the historical universe from CRSP and Compustat, retained delisted firms, and made fundamentals available only after publication. I wrote automated checks to flag observations dated after the portfolio decision.

### Selecting models and tracking trials

I used 2001–2014 for model development and 2015–2025 for out-of-sample evaluation. I required a signal change to improve turnover-adjusted Sharpe by more than 0.05 in development. I logged all 76 trials so I could estimate how much performance to expect from model selection alone.

### What each layer added

| 2001–2014 | Sharpe ratio | Worst drawdown |
|---|---|---|
| Score alone | 1.12 | −12.2% |
| + compared within industry | 1.19 | −13.2% |
| + shared bets removed | 1.27 | −6.4% |
| + market exposure (final) | 0.98 | −13.2% |
PCA neutralization produced the largest improvement in downside risk. It cut maximum drawdown from 13.2% to 6.4% and raised Sharpe from 1.19 to 1.27. Adding market exposure to pursue higher absolute returns gave back the entire drawdown improvement and reduced Sharpe to 0.98. That trade-off mattered because the competition rewarded risk-adjusted performance.

### How well the signal generalized

- **Out-of-sample performance.** The final portfolio’s gross Sharpe rose from 0.98 in development to 1.06 in the test period. Both figures exclude execution and borrow costs.
- **Predictive power.** I measured weekly rank information coefficient (IC) as the Spearman correlation between scores and next-week market-adjusted returns. Mean IC rose from 0.021 to 0.031, with Newey–West t-statistics of 6.3 and 6.1, respectively. In the test period, 52.9% of short candidates underperformed the market.
- **Multiple testing.** Under the no-skill assumption, the expected best Sharpe across 76 trials was approximately 0.62. The deflated Sharpe statistic was 0.91, below a 95% confidence threshold.
- **Short-squeeze stress test.** During the November 2020–February 2021 rally in speculative stocks, the unadjusted score portfolio lost 7.9%. The full portfolio gained 3.5%.

I also used a block bootstrap to simulate 10,000 ten-week competitions, preserving clusters of high and low volatility. Roughly one-third produced a negative turnover-adjusted Sharpe. Even with the historical edge intact, a losing season was common.

## Results

![Official class leaderboard data](/images/projects/statistical-short-selling.svg)

We outperformed IVV by **4.28 percentage points** with annualized volatility of 11.20% versus 21.21% and a maximum drawdown of −4.05% versus −11.35%. Realized beta was 0.35, above the final strategy’s 0.25 target.

During the week of November 16, IVV fell 8.44% and we lost 2.48%. Over the following week and a half, IVV rebounded 6.99% and we gained 2.39%. Our lower market exposure cushioned the selloff and limited participation in the recovery.

### Against the other funds

![Official class leaderboard data](/images/projects/statistical-short-selling-funds.svg)

| Place | Score | Return | Sharpe | Worst drawdown |
|---|---|---|---|---|
| 1st | 0.22 | +1.02% | 0.34 | −5.77% |
| **2nd (us)** | **0.21** | **+1.31%** | **0.62** | **−4.05%** |
| 3rd | −0.53 | −1.34% | −0.18 | −11.71% |
| 4th | −1.78 | −8.08% | −1.57 | −13.71% |
| 5th | −2.51 | −5.02% | −2.32 | −9.68% |
Our ten largest positions accounted for 16.7% of the portfolio. The next most diversified fund held 50.1% in its top ten.

The course ranked funds by `Sharpe − 0.5 × average weekly turnover`, with turnover expressed as a fraction of NAV. Our 0.62 Sharpe led the winning fund by 0.28, but our 81.5% weekly turnover incurred a 0.41-point penalty. We finished **second by 0.01**.

## Challenges

### Changing strategies drove turnover

We started with sector ETFs, moved to clusters of correlated stocks, then shifted to industry groups and finally to the three-factor stock model. Each of the four largest reallocations traded between 142% and 259% of NAV. Once I froze the strategy, average weekly turnover fell to roughly 21%.

### Model complexity raised trading costs

I compared the equal-weight score with linear and logistic regression, gradient-boosted trees, and a neural network that adjusted signal weights to market conditions. I retrained the regression and tree models each January and passed their predictions through the same portfolio engine. In development, the equal-weight score earned a turnover-adjusted Sharpe of 0.75. Boosted trees traded roughly 18 times as much and scored −0.07.

The autoencoder exposed a different problem. I estimated latent risk factors from the same characteristics used to predict returns. Neutralizing those factors stripped out the variation the model relied on to select stocks. PCA on trailing returns let me estimate common exposures independently of the characteristic model.

### Defining the short book’s contribution

I spent much of the season optimizing portfolio-level Sharpe before specifying how I would evaluate short selection. That left a gap in the research design. A low-beta portfolio can beat a falling market even when its shorts perform no better than a random draw.

## Limitations

**The live short book showed no clear edge.** Across the last four systematic portfolios, mean rank IC was −0.02 and only 49.7% of shorts lagged the market, versus 52.9% historically out of sample. Low beta and the long book accounted for most of our lead. I would report each book’s beta-adjusted contribution, hit rate, and average gain and loss separately. A hit rate near 50% can still be profitable if winners are larger than losers.

**The live sample spans several strategies.** The competition lasted 52 trading days. The final model ran for roughly one month, and full-season market-adjusted alpha had a t-statistic of just 0.6. I would freeze the model for at least a year of paper trading and track confidence intervals on each book’s alpha.

**The launch schedule cost us points.** Holding realized Sharpe fixed and substituting 21% weekly turnover gives a score of about 0.51. That calculation isolates the penalty. Launching with the final model would also have changed returns. I would complete model selection before the first submission and run challengers in parallel on paper.

**The beta target conflicted with the scoring objective.** Across the last four portfolios, the score alone gained 0.1% while the full strategy lost 1.1%. That comparison bundles several controls. I would isolate the IVV overlay by holding stock weights fixed and comparing the 0.25 target with a zero-beta target and an unhedged book. The historical results already favored omitting the overlay on turnover-adjusted Sharpe.

**Borrow costs may absorb the short-side edge.** In an earlier model, charging 10 basis points per trade and 1% annualized borrow reduced test-period Sharpe from 0.70 to 0.60. At 3% borrow, Sharpe fell to 0.47. A flat fee misses the central risk in my thesis. The stocks most likely to be overpriced may also be the hardest to borrow. I would rerun the final model with point-in-time stock loan fees and availability, excluding unavailable names before portfolio construction.

**The strongest signal weakened under stress.** Sharpe fell from 1.0–1.4 in calmer regimes to 0.36 under stress as low volatility lost predictive power. Reducing its weight during stress made performance worse. I would measure conditional IC and cross-stock correlations separately to distinguish a loss of forecasting power from a rise in common risk.

**Momentum exposed the short book to reversals.** Momentum contributed to roughly 40% of losing shorts, often when recent losers rebounded. I would test a cap on the momentum contribution for stocks with extreme trailing losses and measure its effect on short-book tail losses, turnover, and net alpha.

**Live and historical inputs differed.** I used CRSP for historical prices and Yahoo Finance for live prices, with slightly different eligibility rules. I would replay each submission date through both pipelines and compare universe membership, rank changes, and final weights before consolidating the data sources.
