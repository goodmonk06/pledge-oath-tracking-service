// Domain Event Types

export interface DomainEvent<T = any> {
  id: string
  type: string
  timestamp: Date
  data: T
  metadata?: Record<string, any>
}

// Pledge Events
export interface PledgeCreatedEvent extends DomainEvent {
  type: 'pledge.created'
  data: {
    pledgeId: string
    memberId: string
    communityId: string
    title: string
    templateId?: string
  }
}

export interface PledgeUpdatedEvent extends DomainEvent {
  type: 'pledge.updated'
  data: {
    pledgeId: string
    memberId: string
    changes: Record<string, any>
  }
}

export interface PledgeStatusChangedEvent extends DomainEvent {
  type: 'pledge.status_changed'
  data: {
    pledgeId: string
    memberId: string
    fromStatus: string
    toStatus: string
  }
}

export interface PledgeCompletedEvent extends DomainEvent {
  type: 'pledge.completed'
  data: {
    pledgeId: string
    memberId: string
    communityId: string
    completedAt: Date
  }
}

export interface PledgeBrokenEvent extends DomainEvent {
  type: 'pledge.broken'
  data: {
    pledgeId: string
    memberId: string
    communityId: string
  }
}

// Checkin Events
export interface CheckinCreatedEvent extends DomainEvent {
  type: 'checkin.created'
  data: {
    checkinId: string
    pledgeId: string
    memberId: string
    status: string
  }
}

// Comment Events
export interface CommentCreatedEvent extends DomainEvent {
  type: 'comment.created'
  data: {
    commentId: string
    pledgeId: string
    authorId: string
    isReply: boolean
    mentions: string[]
  }
}

// Template Events
export interface TemplateUsedEvent extends DomainEvent {
  type: 'template.used'
  data: {
    templateId: string
    pledgeId: string
    memberId: string
  }
}

// Milestone Events
export interface MilestoneCompletedEvent extends DomainEvent {
  type: 'milestone.completed'
  data: {
    milestoneId: string
    pledgeId: string
    memberId: string
  }
}

export type AllDomainEvents =
  | PledgeCreatedEvent
  | PledgeUpdatedEvent
  | PledgeStatusChangedEvent
  | PledgeCompletedEvent
  | PledgeBrokenEvent
  | CheckinCreatedEvent
  | CommentCreatedEvent
  | TemplateUsedEvent
  | MilestoneCompletedEvent

export type EventType = AllDomainEvents['type']

export type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void
