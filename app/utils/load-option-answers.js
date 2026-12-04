// The API only gives the ids of the answers of an option. Those answers are not in the store until
// they are fetched, and the results of a poll count the answers in the store. Make sure the answers
// of every option of the form are loaded (and reloaded when `reload` is true).
export default async function loadOptionAnswers(form, { reload = false } = {}) {
  const questions = await form.get('closedQuestions');
  const optionLists = await Promise.all(
    questions.map((question) => question.get('options'))
  );
  await Promise.all(
    optionLists
      .flatMap((options) => options.toArray())
      .map((option) => {
        const answers = option.hasMany('answers');
        return reload ? answers.reload() : answers.load();
      })
  );
}
