// lib/presentation/screens/youtube_meditation_player_screen.dart
// Embedded in-app YouTube Player for Haven's 9 official Meditation & Breathing videos.
// Uses official webview_flutter with responsive youtube-nocookie.com iframe +
// full in-app playlist switcher (Thiền & Thở) + optional external YouTube fallback.

import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

import '../../domain/models/sleep_meditation_script.dart';

const Set<String> _kBreathingYoutubeIds = {
  'haven-youtube-tho-giam-lo-au-10p',
  'haven-youtube-tho-nang-nang-luong-tram-cam-10p',
  'haven-youtube-tho-ha-nhiet-hung-cam-10p',
  'haven-short-tho-4-7-8',
  'haven-short-tho-hop-4-4-4-4',
  'haven-short-tho-cham-4-6',
  'haven-short-tho-dai-sinh-ly',
  'haven-short-tho-ha-nhiet-4-8',
  'haven-short-tho-cong-huong-5-5',
};

enum _PlaylistFilter { all, meditation, breathing }

class YoutubeMeditationPlayerScreen extends StatefulWidget {
  final YoutubeMeditationVideo initialVideo;
  final bool isManiaGuard;

  const YoutubeMeditationPlayerScreen({
    super.key,
    required this.initialVideo,
    this.isManiaGuard = false,
  });

  @override
  State<YoutubeMeditationPlayerScreen> createState() =>
      _YoutubeMeditationPlayerScreenState();
}

class _YoutubeMeditationPlayerScreenState
    extends State<YoutubeMeditationPlayerScreen> {
  late YoutubeMeditationVideo _currentVideo;
  late final WebViewController _webController;
  _PlaylistFilter _filter = _PlaylistFilter.all;
  bool _isLoading = true;

  List<YoutubeMeditationVideo> get _allAllowedVideos {
    return kYoutubeMeditationVideos.where((video) {
      if (widget.isManiaGuard &&
          video.id == kYoutubeBreathingDepressionMeditation.id) {
        return false;
      }
      return true;
    }).toList(growable: false);
  }

  List<YoutubeMeditationVideo> get _filteredVideos {
    final allowed = _allAllowedVideos;
    switch (_filter) {
      case _PlaylistFilter.all:
        return allowed;
      case _PlaylistFilter.meditation:
        return allowed
            .where((v) => !_kBreathingYoutubeIds.contains(v.id))
            .toList(growable: false);
      case _PlaylistFilter.breathing:
        return allowed
            .where((v) => _kBreathingYoutubeIds.contains(v.id))
            .toList(growable: false);
    }
  }

  @override
  void initState() {
    super.initState();
    _currentVideo = widget.initialVideo;

    final controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF0B1419))
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageStarted: (_) {
            if (mounted) setState(() => _isLoading = true);
          },
          onPageFinished: (_) {
            if (mounted) setState(() => _isLoading = false);
          },
        ),
      );

    final platform = controller.platform;
    if (platform is AndroidWebViewController) {
      platform.setMediaPlaybackRequiresUserGesture(false);
    }

    _webController = controller;
    _loadVideoInWebView(_currentVideo);
  }

  void _loadVideoInWebView(YoutubeMeditationVideo video) {
    final html = '''
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #0B1419; overflow: hidden; }
    iframe { position: fixed; inset: 0; width: 100%; height: 100%; border: 0; }
  </style>
</head>
<body>
  <iframe
    src="https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1"
    title="${video.titleVi}"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
    allowfullscreen
  ></iframe>
</body>
</html>
''';
    _webController.loadHtmlString(
      html,
      baseUrl: 'https://www.youtube-nocookie.com',
    );
  }

  void _selectVideo(YoutubeMeditationVideo video) {
    if (video.id == _currentVideo.id) return;
    setState(() {
      _currentVideo = video;
      _isLoading = true;
    });
    _loadVideoInWebView(video);
  }

  Future<void> _openExternally() async {
    final uri = Uri.parse(_currentVideo.watchUrl);
    final launched = await launchUrl(
      uri,
      mode: LaunchMode.externalApplication,
    );
    if (!launched) {
      await launchUrl(uri, mode: LaunchMode.platformDefault);
    }
  }

  @override
  Widget build(BuildContext context) {
    final videos = _filteredVideos;

    return Scaffold(
      backgroundColor: const Color(0xFF0E1A20),
      appBar: AppBar(
        backgroundColor: const Color(0xFF0E1A20),
        foregroundColor: const Color(0xFFF2F8F7),
        elevation: 0,
        title: const Text(
          'Thiền & Thở Haven',
          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
        ),
        actions: [
          TextButton.icon(
            onPressed: _openExternally,
            icon: const Icon(
              Icons.open_in_new_rounded,
              size: 16,
              color: Color(0xFF9DE0D1),
            ),
            label: const Text(
              'YouTube',
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: Color(0xFF9DE0D1),
              ),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          // 16:9 Embedded YouTube Video Player
          AspectRatio(
            aspectRatio: 16 / 9,
            child: Stack(
              children: [
                WebViewWidget(controller: _webController),
                if (_isLoading)
                  const Center(
                    child: CircularProgressIndicator(
                      color: Color(0xFF8CD3C4),
                      strokeWidth: 2.4,
                    ),
                  ),
              ],
            ),
          ),

          // Video details + Full Playlist
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
              children: [
                Text(
                  _currentVideo.titleVi,
                  style: const TextStyle(
                    fontSize: 17,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFFF3FAF9),
                    height: 1.3,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  'Kênh ${_currentVideo.channelName} · ${formatMeditationClock(_currentVideo.durationSeconds)}',
                  style: const TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF8FCAC0),
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _currentVideo.descriptionVi,
                  style: const TextStyle(
                    fontSize: 13.5,
                    color: Color(0xFFB7CECA),
                    height: 1.45,
                  ),
                ),
                const SizedBox(height: 18),

                // Filter chips: Tất cả · Thiền · Thở
                Row(
                  children: [
                    _buildFilterChip(
                      label: 'Tất cả (${_allAllowedVideos.length})',
                      selected: _filter == _PlaylistFilter.all,
                      onTap: () =>
                          setState(() => _filter = _PlaylistFilter.all),
                    ),
                    const SizedBox(width: 8),
                    _buildFilterChip(
                      label: 'Thiền',
                      selected: _filter == _PlaylistFilter.meditation,
                      onTap: () =>
                          setState(() => _filter = _PlaylistFilter.meditation),
                    ),
                    const SizedBox(width: 8),
                    _buildFilterChip(
                      label: 'Bài thở',
                      selected: _filter == _PlaylistFilter.breathing,
                      onTap: () =>
                          setState(() => _filter = _PlaylistFilter.breathing),
                    ),
                  ],
                ),
                const SizedBox(height: 14),

                // Playlist items
                for (final video in videos)
                  _buildPlaylistTile(
                    video: video,
                    isActive: video.id == _currentVideo.id,
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip({
    required String label,
    required bool selected,
    required VoidCallback onTap,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(999),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 7),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(999),
          color: selected
              ? const Color(0xFF7EC8B8).withValues(alpha: 0.22)
              : Colors.white.withValues(alpha: 0.06),
          border: Border.all(
            color: selected
                ? const Color(0xFF7EC8B8)
                : Colors.white.withValues(alpha: 0.14),
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 12.5,
            fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
            color: selected
                ? const Color(0xFFE6FBF7)
                : const Color(0xFFB5C9C6),
          ),
        ),
      ),
    );
  }

  Widget _buildPlaylistTile({
    required YoutubeMeditationVideo video,
    required bool isActive,
  }) {
    final isBreathing = _kBreathingYoutubeIds.contains(video.id);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => _selectVideo(video),
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(16),
            color: isActive
                ? const Color(0xFF7EC8B8).withValues(alpha: 0.16)
                : Colors.white.withValues(alpha: 0.05),
            border: Border.all(
              color: isActive
                  ? const Color(0xFF7EC8B8)
                  : Colors.white.withValues(alpha: 0.10),
              width: isActive ? 1.5 : 1.0,
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(12),
                  color: isActive
                      ? const Color(0xFF285F5A)
                      : const Color(0xFF1A2C34),
                ),
                child: Icon(
                  isActive
                      ? Icons.play_arrow_rounded
                      : (isBreathing
                          ? Icons.air_rounded
                          : Icons.spa_outlined),
                  color: isActive
                      ? const Color(0xFF9EE8D8)
                      : const Color(0xFF9EB5B2),
                  size: 24,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      video.titleVi,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: isActive
                            ? const Color(0xFFF4FCFA)
                            : const Color(0xFFDCE9E7),
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '${isBreathing ? 'Bài thở' : 'Thiền'} · ${formatMeditationClock(video.durationSeconds)}${isActive ? ' · Đang phát' : ''}',
                      style: TextStyle(
                        fontSize: 12,
                        color: isActive
                            ? const Color(0xFF98E0D0)
                            : const Color(0xFF8FA7A4),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
