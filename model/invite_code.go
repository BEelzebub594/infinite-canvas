package model

// InviteCode 注册邀请码，一次性使用。
type InviteCode struct {
	ID        string `json:"id" gorm:"primaryKey"`
	Code      string `json:"code" gorm:"size:64;uniqueIndex"`
	Note      string `json:"note" gorm:"size:191"`
	UsedBy    string `json:"usedBy" gorm:"size:64"`
	UsedAt    string `json:"usedAt" gorm:"size:64"`
	CreatedAt string `json:"createdAt" gorm:"size:64"`
	UpdatedAt string `json:"updatedAt" gorm:"size:64"`
}

// InviteCodeList 邀请码列表。
type InviteCodeList struct {
	Items []InviteCode `json:"items"`
	Total int          `json:"total"`
}
