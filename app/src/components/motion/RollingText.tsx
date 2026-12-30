/** 链接内嵌双行文字：鼠标悬停时向上滚动换行（重复行对屏幕阅读器隐藏） */
export default function RollingText({ text }: { text: string }) {
  return (
    <span className="link-roll">
      <span className="link-roll-inner">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </span>
    </span>
  )
}
