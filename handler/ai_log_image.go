package handler

import (
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/tigerowo/infinite-canvas/service"
)

// AILogImage 返回 AI 调用日志中保存的图片文件。
func AILogImage(w http.ResponseWriter, r *http.Request, name string) {
	path, ok := service.AILogImagePath(name)
	if !ok {
		http.NotFound(w, r)
		return
	}
	data, err := os.ReadFile(path)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	contentType := "application/octet-stream"
	switch strings.ToLower(filepath.Ext(name)) {
	case ".png":
		contentType = "image/png"
	case ".jpg", ".jpeg":
		contentType = "image/jpeg"
	case ".webp":
		contentType = "image/webp"
	case ".gif":
		contentType = "image/gif"
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "private, max-age=86400")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}
