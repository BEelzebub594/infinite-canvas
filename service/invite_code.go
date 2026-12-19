package service

import (
	"crypto/rand"
	"math/big"
	"strings"

	"github.com/tigerowo/infinite-canvas/model"
	"github.com/tigerowo/infinite-canvas/repository"
)

const inviteCodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

func randomInviteCode() string {
	b := make([]byte, 8)
	for i := range b {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(inviteCodeAlphabet))))
		if err != nil {
			b[i] = inviteCodeAlphabet[0]
			continue
		}
		b[i] = inviteCodeAlphabet[n.Int64()]
	}
	return "IC-" + string(b)
}

// ListInviteCodes 返回邀请码列表，并把使用者 ID 换成用户名展示。
func ListInviteCodes() (model.InviteCodeList, error) {
	items, err := repository.ListInviteCodes()
	if err != nil {
		return model.InviteCodeList{}, err
	}
	for i := range items {
		if items[i].UsedBy != "" {
			if user, ok, err := repository.GetUserByID(items[i].UsedBy); err == nil && ok {
				items[i].UsedBy = user.Username
			}
		}
	}
	return model.InviteCodeList{Items: items, Total: len(items)}, nil
}

// CreateInviteCodes 批量生成一次性邀请码。
func CreateInviteCodes(count int, note string) ([]model.InviteCode, error) {
	if count <= 0 {
		count = 1
	}
	if count > 100 {
		count = 100
	}
	note = strings.TrimSpace(note)
	if len([]rune(note)) > 100 {
		note = string([]rune(note)[:100])
	}
	created := make([]model.InviteCode, 0, count)
	for i := 0; i < count; i++ {
		for attempt := 0; attempt < 5; attempt++ {
			item := model.InviteCode{
				ID:        newID("invite"),
				Code:      randomInviteCode(),
				Note:      note,
				CreatedAt: now(),
				UpdatedAt: now(),
			}
			err := repository.CreateInviteCode(item)
			if err == nil {
				created = append(created, item)
				break
			}
			if !strings.Contains(strings.ToLower(err.Error()), "unique") {
				return nil, err
			}
		}
	}
	return created, nil
}

// DeleteInviteCode 删除邀请码。
func DeleteInviteCode(id string) error {
	return repository.DeleteInviteCode(id)
}

func requireInviteCodeEnabled(settings model.Settings) bool {
	return settings.Public.Auth.RequireInviteCode == nil || *settings.Public.Auth.RequireInviteCode
}

// ValidateInviteCode 校验邀请码可用（不消耗）。
func ValidateInviteCode(code string) (model.InviteCode, error) {
	code = strings.ToUpper(strings.TrimSpace(code))
	if code == "" {
		return model.InviteCode{}, safeMessageError{message: "请输入邀请码"}
	}
	item, ok, err := repository.GetInviteCodeByCode(code)
	if err != nil {
		return model.InviteCode{}, err
	}
	if !ok {
		return model.InviteCode{}, safeMessageError{message: "邀请码无效"}
	}
	if item.UsedBy != "" {
		return model.InviteCode{}, safeMessageError{message: "邀请码已被使用"}
	}
	return item, nil
}
