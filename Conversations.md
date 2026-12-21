# Conversations Database Design

### Core Entities

**User** 

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| userEid | String | Primary key | Single static identifier required; other meta info can be queried dynamically |
| insertedAt | DateTime | Creation timestamp | gonna be helpful some way |

**Access**
    
This will be handled mostly by the access management
    
| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| accessId | UUID | Primary key |  |
| userEid | String | Foreign key to User | This is a one user → one/many accesses relationship |
| accessTier | Enum | 'tester', 'quota', 'team', 'full' |  |
| startDate | DateTime | When access begins |  |
| expiryDate | DateTime | When access expires |  |
| quote | Integer (Optional) | How many messages in the current quota |  |

**Usage** 

- Account for monthly/periodical quota
- Retain historic data
- requires a fixed, and predetermined cadence for entire database

When is this initilaized?

1. ~~first message in our determined cadence, e.g. calendar month **or**~~
2. when a package is purchased (until the quota next refreshdate provided by the access management) **or**
3. ~~create cronjob to upsert usage information retrospectively (out of sync – bad!!)~~

https://github.com/amboss-mededu/access-management/blob/master/docs/endpoints.md

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| usageId | UUID | Primary key |  |
| userEid | String | Foreign key to User | One user ←→ many usages |
| billingPeriodStart | DateTime | Start of tracking period | Optional fields to be able to update the usage by cron jobs, e.g. reset monthly etc. |
| billingPeriodEnd | DateTime | End of tracking period |  |
| usedQuota | Integer | Messages **used** in period |  |

**Conversation** 

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| conversationId | UUID | Primary key |  |
| assistant | Assistant | Snapshot of latest assistant metadata | used to inject metadata to conversation |
| title | String | Conversation title |  |
| createdAt | DateTime | Creation timestamp |  |
| lastUpdated | DateTime | Last activity timestamp |  |
| isDeleted | Boolean | Soft delete flag |  |
| interactions | Interaction[] | Array of interactions | Contains “hard copies” of interactions |

**ConversationMembership**

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| conversationMembershipId | UUID | Primary key |  |
| conversationId | UUID | Foreign key to Conversation |  |
| userEid | String | Foreign key to User |  |
| accessLevel | Enum | 'alpha', 'beta', 'omega' | tbd whether action- or role-based etc. |

**Interaction** 

- Do we ever want to access interaction outside conversations
- Whats happens if I duplicate a conversation?
- Do these entities live inside Conversation – Yes, same for the message

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| interactionId | UUID | Primary key |  |
| messages | Message[] | Messages included in this interaction |  |
| createdAt | DateTime | Creation timestamp |  |
| lastUpdated | DateTime | Last activity timestamp |  |
| summary | String | Summarizes the messages contained within the given interaction | for later summary, titling or context of long conversations |
| createdBy | String | Foreign key to User | Initiator of this interaction |
| context | String | … of stuff | describing whatever we think matters to the LLM or the MCP(?) |

**Message** 

| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| messageId | UUID | Primary key |  |
| role | Enum | 'user', 'assistant' |  |
| content | Text | Message content |  |
| createdAt | DateTime | Creation timestamp |  |
| type | Enum | 'text', 'table', … |  |

**ContextAsset**
    
| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| assetId | UUID | Primary key |  |
| type | Enum | 'question', 'article', 'media' |  |
| content | Text/Ref | Content or reference |  |
| metadata | JSON | Additional properties |  |

**Quota**
    
| Field | Type | Description | Notes |
| --- | --- | --- | --- |
| quotaId | UUID | Primary key |  |
| accessId | UUID | Foreign key to Access |  |
| quotaType | Enum | 'one-time', 'recurring', 'unlimited' |  |
| recurringPeriod | Enum | null, 'daily', 'weekly', 'monthly' |  |
| messageLimit | Integer | Messages per period (or total for one-time) |  |
| startDate | DateTime | When quota begins |  |
| expiryDate | DateTime | When quota expires |  |

