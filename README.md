# 甲子園 CHRONICLE V01
新規Repository（推奨 KoshienChronicle）へ全ファイルをルートにアップロード。GitHub Pages main/(root)。本アプリはBASEBALL CHRONICLEとは別の保存・キャッシュ。スマートフォンでホーム画面へ追加可能なPWA構成。

- 47都道府県92校、18人/校、初期学年1～3年。2025年夏の出場校を中心に歴代強豪を追加。現在の学校・選手の状態を示すものではない。
- 6回の練習、収録校だけの県予選、各都道府県1校の全国大会。1校しか収録していない地域は自動代表。実際の49代表制・予選日程・春選抜・秋大会とは異なる簡易ルール。延長12回で引分は再試合し、決着試合のみ記録。
- 学校力: 実績収録校は44+round(5*ln(1+春夏出場回数)+6*ln(1+優勝回数))、上限86。未収録校はゲーム用仮値。京都国際は優勝1を確認、出場回数未収録。
- 京都教育大学附属: 横山（1番中堅）、北尾（2番二塁）の隠し選手を初期設定。両者はゲーム用の架空能力、姓のみ使用。卒業後は通常の新入生。
- 一部学校の有名な成人プロOBを世代混合の初期選手として任意登場（デフォルトON）。現役高校生の名簿は使用せず、その他は地域風の架空名。能力は架空。沖縄の姓は地域の姓分布を参考に設定。
- 自校の試合成績、在学通算・卒業生、歴代優勝校を保存。localStorageのため定期的にJSONバックアップ推奨。復元は基本形式チェックのみ。試合途中采配、詳細観戦、全校の完全名簿、実績未収録校の調査、ドラフト、春・秋大会は今後。

## 参照
学校実績: https://data-man.com/kokoyakyu/ranking/win-lose/team/total/champ/region/pref/ ; https://data-man.com/kokoyakyu/history/by-year/summer/chugoku/ ; https://data-man.com/kokoyakyu/pref/kyoto/ ; https://data-man.com/kokoyakyu/pref/okinawa/
プロOB: https://www.osakatoin.ed.jp/senior/g3club/baseball/ ; https://pacificleague.com/news/2018/6/5056 ; https://www.baseballchannel.jp/npb/15635/ ; https://heian-baseball-club.net/history/history-03 ; https://www.tp-bb.jp/contents/434?feature_id=10
沖縄姓: https://myoji-yurai.net/prefectureRanking.htm?page=0&prefecture=%E6%B2%96%E7%B8%84%E7%9C%8C

## 検証
Node.js: 5年455決着試合、全試合整合性、47都道府県、18名維持、横山・北尾の初期打順、卒業生30名の保存を確認。JavaScript構文チェック。ブラウザ・PWA・localStorage実機は環境制約で未検証。

## V01.3
練習前の野手・投手平均能力と潜在上限、選手別伸びしろ、練習後の能力変化と今年度の練習履歴を追加。既存の練習成長ロジックとセーブ形式・保存キーは維持。更新前の履歴は復元できない。練習履歴は次年度開始時にリセット。
