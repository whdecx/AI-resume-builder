from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

analyzer = SentimentIntensityAnalyzer()
text = "You are "
score = analyzer.polarity_scores(text)
print(score)

if -0.7 < -0.5:
    print("ww")