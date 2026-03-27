import type { ReactNode } from 'react'

interface Props {
  title: string
  description?: string
  extra?: ReactNode
}

export function PageHeader({ title, description, extra }: Props) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {extra && <div className="flex items-center gap-3">{extra}</div>}
    </div>
  )
}
