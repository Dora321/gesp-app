const assert = require('node:assert/strict');

async function readProgress(page, lessonPath) {
  return page.evaluate(
    (path) => JSON.parse(localStorage.getItem('gesp_learning_data') || '{}').lessons?.[path],
    lessonPath,
  );
}

async function verifyScienceExitCheck(page, baseUrl, lessonPath, { verifyRetry = false, reading = false } = {}) {
  const { scienceExitChecks } = await import('../../src/data/science-exit-checks/index.js');
  const questions = scienceExitChecks[lessonPath];
  await page.goto(baseUrl + lessonPath);
  if (reading) await page.getByTestId('esp32-read-stage').waitFor();
  const link = page.getByRole('link', { name: '去做出门检查', exact: true });
  await link.click();
  assert.equal(new URL(page.url()).hash, '#science-exit-check');
  const check = page.getByRole('region', { name: '出门检查', exact: true });
  await check.getByRole('group', { name: questions[0].prompt, exact: true }).waitFor();
  await page.waitForFunction(() => {
    const bounds = document.getElementById('science-exit-check').getBoundingClientRect();
    return bounds.top < innerHeight && bounds.bottom > 0;
  });
  assert.equal((await readProgress(page, lessonPath)).status, 'learning');

  async function submitAttempt(firstWrong) {
    for (const [index, question] of questions.entries()) {
      const wrong = firstWrong && index === 0;
      const answer = wrong ? (question.answer + 1) % 4 : question.answer;
      const group = check.getByRole('group', { name: question.prompt, exact: true });
      const submit = check.getByRole('button', { name: '提交答案', exact: true });
      await group.waitFor();
      assert.ok(await submit.isDisabled(), 'Select an answer before submitting');
      await group.getByRole('radio', { name: question.options[answer], exact: true }).check();
      await submit.click();
      await check.getByRole('status').getByText(wrong ? /^答错了/ : '答对了').waitFor();
      await check.getByText(question.explanation, { exact: true }).waitFor();
      const moreQuestions = index < questions.length - 1;
      const progress = await readProgress(page, lessonPath);
      assert.equal(progress.status, firstWrong || moreQuestions ? 'learning' : 'mastered');
      await check.getByRole('button', { name: moreQuestions ? '下一题' : '查看结果', exact: true }).click();
    }
  }

  if (verifyRetry) {
    await submitAttempt(true);
    await check.getByText(`答对了 ${questions.length - 1} / ${questions.length} 题。可以重做，再试一次。`, { exact: true }).waitFor();
    await check.getByRole('button', { name: '重做出门检查', exact: true }).click();
  }

  await submitAttempt(false);
  await check.getByText('全部答对，出门检查完成！', { exact: true }).waitFor();

  if (verifyRetry) {
    const passedProgress = await readProgress(page, lessonPath);
    await page.reload();
    await check.getByText('本课已过关。你可以再答一遍复习。', { exact: true }).waitFor();
    const firstQuestion = questions[0];
    const wrongAnswer = firstQuestion.options[(firstQuestion.answer + 1) % 4];
    await check.getByRole('radio', { name: wrongAnswer, exact: true }).check();
    await check.getByRole('button', { name: '提交答案', exact: true }).click();
    await check.getByRole('status').getByText(/^答错了/).waitFor();
    assert.deepEqual(await readProgress(page, lessonPath), passedProgress, 'A wrong answer during review must preserve mastery');
  }
}

module.exports = { verifyScienceExitCheck };
