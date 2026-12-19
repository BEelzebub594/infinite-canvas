package repository

import (
	"errors"

	"github.com/tigerowo/infinite-canvas/model"
	"gorm.io/gorm"
)

// ListInviteCodes 按创建时间倒序返回全部邀请码。
func ListInviteCodes() ([]model.InviteCode, error) {
	db, err := DB()
	if err != nil {
		return nil, err
	}
	var items []model.InviteCode
	err = db.Order("created_at desc").Find(&items).Error
	return items, err
}

// GetInviteCodeByCode 按邀请码查询。
func GetInviteCodeByCode(code string) (model.InviteCode, bool, error) {
	db, err := DB()
	if err != nil {
		return model.InviteCode{}, false, err
	}
	var item model.InviteCode
	err = db.Where("code = ?", code).First(&item).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return model.InviteCode{}, false, nil
	}
	if err != nil {
		return model.InviteCode{}, false, err
	}
	return item, true, nil
}

// CreateInviteCode 新增邀请码。
func CreateInviteCode(item model.InviteCode) error {
	db, err := DB()
	if err != nil {
		return err
	}
	return db.Create(&item).Error
}

// DeleteInviteCode 删除邀请码。
func DeleteInviteCode(id string) error {
	db, err := DB()
	if err != nil {
		return err
	}
	return db.Where("id = ?", id).Delete(&model.InviteCode{}).Error
}

// ConsumeInviteCode 原子地把未使用的邀请码标记为已使用。
func ConsumeInviteCode(id string, userID string, usedAt string) (bool, error) {
	db, err := DB()
	if err != nil {
		return false, err
	}
	res := db.Model(&model.InviteCode{}).Where("id = ? AND used_by = ?", id, "").Updates(map[string]any{
		"used_by":    userID,
		"used_at":    usedAt,
		"updated_at": usedAt,
	})
	return res.RowsAffected > 0, res.Error
}

// ReleaseInviteCode 回滚邀请码使用状态（注册失败时调用）。
func ReleaseInviteCode(id string) error {
	db, err := DB()
	if err != nil {
		return err
	}
	return db.Model(&model.InviteCode{}).Where("id = ?", id).Updates(map[string]any{
		"used_by": "",
		"used_at": "",
	}).Error
}
