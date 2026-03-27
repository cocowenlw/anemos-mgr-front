import React from 'react'
import { Button, Result } from 'antd'

interface Props {
  children: React.ReactNode
}
interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface">
          <Result
            status="error"
            title="页面出现异常"
            subTitle={this.state.error?.message || '渲染过程中发生了未知错误'}
            extra={
              <Button type="primary" onClick={() => this.setState({ hasError: false, error: null })}>
                重新加载
              </Button>
            }
          />
        </div>
      )
    }
    return this.props.children
  }
}
