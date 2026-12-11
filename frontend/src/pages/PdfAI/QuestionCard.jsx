
const QuestionCard = ({
  question,
  questionNumber,
  selectedAnswer,
  onAnswerChange,
}) => {
  return (
    <div className="exam-question">
      <h3>
        Q{questionNumber}. {question.question}
      </h3>

      <div className="exam-options">
        {question.options.map((option, index) => (
          <label key={index}>
            <input
              type="radio"
              name={`question-${questionNumber}`}
              value={option}
              checked={selectedAnswer === option}
              onChange={() => onAnswerChange(option)}
            />

            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;
