/** 引脚 / 外设上要报给学生的“用错了”：pyType 对应 Python 异常类，message 直接是中文（OSError 的 ENODEV 这类是 errno 名）。 */
export class SimError extends Error {
  constructor(type, message) {
    super(message);
    this.name = 'SimError';
    this.pyType = type;
  }
}
