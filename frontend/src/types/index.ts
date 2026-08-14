// 领域类型定义

export type SubjectKey =
  | 'chinese'
  | 'math'
  | 'english'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'geography'
  | 'history'
  | 'politics'

export interface Category {
  id: string
  name: string
  subject: SubjectKey | 'all'
  count: number
}

export interface Question {
  id: string
  content: string
  subject: SubjectKey
  knowledgePoint: string
  source: string
  aiAnalysis: string
  reviewCount: number
  createdAt: string
  image?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}

export interface Conversation {
  id: string
  title: string
  preview: string
  updatedAt: string
  messages: ChatMessage[]
}

export interface QuestionCreate {
  content: string
  subject: SubjectKey
  knowledgePoint: string
  source: string
  image?: File | null
}
