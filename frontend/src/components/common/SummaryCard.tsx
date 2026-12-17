import type { LucideIcon } from "lucide-react"

type SummaryCardProps = {
  title: string
  value: number
  description: string
  icon: LucideIcon
  iconColor: string
}

const SummaryCard = (props: SummaryCardProps) => {
  const Icon = props.icon

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${props.iconColor}`}
      >
        <Icon size={20} />
      </div>

      <h3 className="text-sm font-medium text-slate-700">
        {props.title}
      </h3>

      <p className="mt-1 text-3xl font-bold text-slate-900">
        {props.value}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {props.description}
      </p>
    </div>
  )
}

export default SummaryCard