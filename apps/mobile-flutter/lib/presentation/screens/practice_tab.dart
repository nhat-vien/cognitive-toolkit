// Thực hành tab: "Lộ trình" (a short suggested order) and "Thư viện"
// (everything, with search and category filters), like the web app.

import 'package:flutter/material.dart';

import '../../domain/models/clinical_models.dart';

enum PracticeCategory {
  breathing('Thở', Icons.air_rounded),
  meditation('Thiền', Icons.spa_outlined),
  thinking('Suy nghĩ', Icons.lightbulb_outline_rounded),
  talking('Trò chuyện', Icons.forum_outlined);

  final String labelVi;
  final IconData icon;
  const PracticeCategory(this.labelVi, this.icon);
}

class PracticeItem {
  final PracticeCategory category;
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onOpen;

  const PracticeItem({
    required this.category,
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onOpen,
  });
}

/// Order of categories suggested for each focus. Only an order to try things
/// in; nothing is tracked or scored.
List<PracticeCategory> pathwayOrderFor(DisorderFocus focus) {
  switch (focus) {
    case DisorderFocus.anxiety:
      return const [
        PracticeCategory.breathing,
        PracticeCategory.thinking,
        PracticeCategory.meditation,
      ];
    case DisorderFocus.depression:
      return const [
        PracticeCategory.thinking,
        PracticeCategory.meditation,
        PracticeCategory.talking,
      ];
    case DisorderFocus.bipolar1:
    case DisorderFocus.bipolar2:
    case DisorderFocus.cyclothymia:
      return const [
        PracticeCategory.meditation,
        PracticeCategory.breathing,
        PracticeCategory.thinking,
      ];
  }
}

String _fold(String s) {
  const from =
      'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
  const to =
      'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
  final b = StringBuffer();
  for (final ch in s.toLowerCase().split('')) {
    final i = from.indexOf(ch);
    b.write(i >= 0 ? to[i] : ch);
  }
  return b.toString();
}

class PracticeTab extends StatefulWidget {
  final List<PracticeItem> items;
  final DisorderFocus focus;

  const PracticeTab({super.key, required this.items, required this.focus});

  @override
  State<PracticeTab> createState() => _PracticeTabState();
}

class _PracticeTabState extends State<PracticeTab> {
  int _subTab = 0; // 0: Lộ trình, 1: Thư viện
  final TextEditingController _searchCtrl = TextEditingController();
  PracticeCategory? _filter;

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
          child: Container(
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: scheme.surfaceContainerHighest.withValues(alpha: 0.8),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Row(
              children: [
                _segment(0, 'Lộ trình'),
                _segment(1, 'Thư viện'),
              ],
            ),
          ),
        ),
        Expanded(child: _subTab == 0 ? _buildPathway() : _buildLibrary()),
      ],
    );
  }

  Widget _segment(int index, String label) {
    final scheme = Theme.of(context).colorScheme;
    final selected = _subTab == index;
    return Expanded(
      child: Semantics(
        button: true,
        selected: selected,
        child: Material(
          color: selected ? scheme.surface : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
          child: InkWell(
            key: Key('practice-subtab-$index'),
            borderRadius: BorderRadius.circular(10),
            onTap: () => setState(() => _subTab = index),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 40),
              child: Center(
                child: Text(
                  label,
                  style: TextStyle(
                    fontSize: 13.5,
                    fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                    color: scheme.onSurface,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildPathway() {
    final scheme = Theme.of(context).colorScheme;
    final steps = <PracticeItem>[
      for (final c in pathwayOrderFor(widget.focus))
        ...widget.items.where((i) => i.category == c).take(1),
    ];
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 110),
      children: [
        Text(
          'Lộ trình của bạn',
          style: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w700,
            color: scheme.onSurface,
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'Vài bài nên thử trước, theo thứ tự. Làm bài nào cũng được, bỏ qua cũng không sao.',
          style: TextStyle(
            fontSize: 13.5,
            height: 1.45,
            color: scheme.onSurface.withValues(alpha: 0.7),
          ),
        ),
        const SizedBox(height: 12),
        for (var i = 0; i < steps.length; i++)
          _itemCard(steps[i], stepNumber: i + 1),
        const SizedBox(height: 4),
        Align(
          alignment: Alignment.centerLeft,
          child: TextButton(
            onPressed: () => setState(() => _subTab = 1),
            child: const Text('Xem tất cả bài trong Thư viện'),
          ),
        ),
      ],
    );
  }

  Widget _buildLibrary() {
    final scheme = Theme.of(context).colorScheme;
    final q = _fold(_searchCtrl.text.trim());
    final shown = widget.items.where((i) {
      if (_filter != null && i.category != _filter) return false;
      return q.isEmpty || _fold('${i.title} ${i.subtitle}').contains(q);
    }).toList();
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 110),
      children: [
        TextField(
          key: const Key('practice-search'),
          controller: _searchCtrl,
          onChanged: (_) => setState(() {}),
          style: const TextStyle(fontSize: 14),
          decoration: InputDecoration(
            hintText: 'Tìm bài tập',
            prefixIcon: const Icon(Icons.search_rounded, size: 20),
            isDense: true,
            filled: true,
            fillColor: scheme.surface.withValues(alpha: 0.96),
            contentPadding: const EdgeInsets.symmetric(vertical: 12),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: scheme.outlineVariant),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: scheme.outlineVariant),
            ),
          ),
        ),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              _filterChip(null, 'Tất cả', Icons.apps_rounded),
              for (final c in PracticeCategory.values)
                _filterChip(c, c.labelVi, c.icon),
            ],
          ),
        ),
        const SizedBox(height: 10),
        if (shown.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 24),
            child: Text(
              'Không tìm thấy bài nào khớp. Thử từ khác hoặc chọn "Tất cả".',
              key: const Key('practice-empty'),
              style: TextStyle(
                fontSize: 13.5,
                color: scheme.onSurface.withValues(alpha: 0.7),
              ),
            ),
          ),
        for (final item in shown) _itemCard(item),
      ],
    );
  }

  Widget _filterChip(PracticeCategory? c, String label, IconData icon) {
    final selected = _filter == c;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        key: Key('practice-filter-${c?.name ?? 'all'}'),
        avatar: Icon(icon, size: 16),
        showCheckmark: false,
        label: Text(label, style: const TextStyle(fontSize: 12.5)),
        selected: selected,
        onSelected: (_) => setState(() => _filter = c),
      ),
    );
  }

  Widget _itemCard(PracticeItem item, {int? stepNumber}) {
    final scheme = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Material(
        color: scheme.surface.withValues(alpha: 0.96),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(16),
          side: BorderSide(color: scheme.outlineVariant),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: item.onOpen,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Row(
              children: [
                Container(
                  width: 38,
                  height: 38,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: scheme.primary.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: stepNumber != null
                      ? Text(
                          '$stepNumber',
                          style: TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w700,
                            color: scheme.primary,
                          ),
                        )
                      : Icon(item.icon, size: 20, color: scheme.primary),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.title,
                        style: TextStyle(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w700,
                          color: scheme.onSurface,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        item.subtitle,
                        style: TextStyle(
                          fontSize: 12.5,
                          height: 1.35,
                          color: scheme.onSurface.withValues(alpha: 0.68),
                        ),
                      ),
                    ],
                  ),
                ),
                Icon(
                  Icons.chevron_right_rounded,
                  size: 20,
                  color: scheme.onSurface.withValues(alpha: 0.5),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
