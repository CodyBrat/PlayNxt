import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Keyboard, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProductCard from '../../components/product/ProductCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import searchService from '../../services/searchService';
import { saveRecentSearches, loadRecentSearches } from '../../utils/storage';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

const SearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [pagination, setPagination] = useState(null);
  const [filters, setFilters] = useState(null);
  const [sortBy, setSortBy] = useState('relevance');
  const inputRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    loadRecent();
    setTimeout(() => inputRef.current?.focus(), 300);
  }, []);

  const loadRecent = async () => {
    const recent = await loadRecentSearches();
    if (recent) setRecentSearches(recent);
  };

  const handleQueryChange = (text) => {
    setQuery(text);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (text.trim().length >= 2) {
      debounceTimer.current = setTimeout(async () => {
        try {
          const sugs = await searchService.getSuggestions(text);
          setSuggestions(sugs);
        } catch (e) {
          setSuggestions([]);
        }
      }, 300);
    } else {
      setSuggestions([]);
    }
  };

  const performSearch = useCallback(async (searchQuery = query) => {
    if (!searchQuery.trim()) return;
    Keyboard.dismiss();
    setSuggestions([]);
    setIsSearching(true);
    setHasSearched(true);

    try {
      const data = await searchService.search(searchQuery, { sort: sortBy, limit: 20 });
      setResults(data.products || []);
      setPagination(data.pagination);
      setFilters(data.filters);

      // Save to recent
      const updated = [searchQuery, ...recentSearches.filter((s) => s !== searchQuery)].slice(0, 10);
      setRecentSearches(updated);
      await saveRecentSearches(updated);
    } catch (err) {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [query, sortBy, recentSearches]);

  const clearRecent = async () => {
    setRecentSearches([]);
    await saveRecentSearches([]);
  };

  const renderSearchBar = () => (
    <View style={styles.searchBar}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>
      <View style={styles.inputContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={query}
          onChangeText={handleQueryChange}
          placeholder="Search products..."
          placeholderTextColor={colors.text.muted}
          returnKeyType="search"
          onSubmitEditing={() => performSearch()}
          selectionColor={colors.primary[500]}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setSuggestions([]); setHasSearched(false); }}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderSuggestions = () => {
    if (suggestions.length === 0) return null;
    return (
      <View style={styles.suggestionsContainer}>
        {suggestions.map((sug, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.suggestionItem}
            onPress={() => {
              setQuery(sug.name);
              performSearch(sug.name);
            }}
          >
            <Text style={styles.sugIcon}>{sug.type === 'category' ? '📂' : '🔍'}</Text>
            <Text style={styles.sugText} numberOfLines={1}>{sug.name}</Text>
            {sug.price && <Text style={styles.sugPrice}>₹{sug.price}</Text>}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderRecent = () => {
    if (recentSearches.length === 0 || hasSearched) return null;
    return (
      <View style={styles.recentSection}>
        <View style={styles.recentHeader}>
          <Text style={styles.recentTitle}>Recent Searches</Text>
          <TouchableOpacity onPress={clearRecent}>
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.recentChips}>
          {recentSearches.map((term, idx) => (
            <TouchableOpacity key={idx} style={styles.recentChip} onPress={() => { setQuery(term); performSearch(term); }}>
              <Text style={styles.recentChipText}>{term}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderProduct = ({ item, index }) => (
    <View style={[styles.productWrapper, index % 2 === 0 ? { marginRight: spacing.sm } : { marginLeft: spacing.sm }]}>
      <ProductCard product={item} onPress={() => navigation.navigate('ProductDetail', { productId: item._id })} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {renderSearchBar()}
      {renderSuggestions()}
      {renderRecent()}

      {isSearching ? (
        <LoadingSpinner message="Searching..." />
      ) : hasSearched ? (
        <FlatList
          data={results}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.resultsList}
          ListHeaderComponent={
            <Text style={styles.resultCount}>{pagination?.totalResults || results.length} results for "{query}"</Text>
          }
          ListEmptyComponent={<ErrorMessage message="No results found" detail="Try a different search term" icon="🔍" />}
          showsVerticalScrollIndicator={false}
        />
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.dark.bg },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base, paddingVertical: spacing.md, gap: spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.dark.surface, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 20, color: colors.text.primary },
  inputContainer: {
    flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.lg, paddingHorizontal: spacing.base, borderWidth: 1, borderColor: colors.dark.border,
  },
  searchIcon: { fontSize: 16, marginRight: spacing.sm },
  input: { flex: 1, ...typography.body, color: colors.text.primary, paddingVertical: spacing.md },
  clearIcon: { fontSize: 14, color: colors.text.muted, padding: spacing.xs },
  suggestionsContainer: {
    marginHorizontal: spacing.base, backgroundColor: colors.dark.surface,
    borderRadius: spacing.radius.md, borderWidth: 1, borderColor: colors.dark.border, overflow: 'hidden',
  },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.base,
    paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.dark.border, gap: spacing.md,
  },
  sugIcon: { fontSize: 14 },
  sugText: { ...typography.body, color: colors.text.primary, flex: 1 },
  sugPrice: { ...typography.bodySmall, color: colors.text.tertiary },
  recentSection: { paddingHorizontal: spacing.xl, paddingVertical: spacing.base },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md },
  recentTitle: { ...typography.label, color: colors.text.secondary },
  clearAllText: { ...typography.bodySmall, color: colors.status.error },
  recentChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  recentChip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2,
    backgroundColor: colors.dark.surface, borderRadius: spacing.radius.full,
    borderWidth: 1, borderColor: colors.dark.border,
  },
  recentChipText: { ...typography.bodySmall, color: colors.text.secondary },
  row: { justifyContent: 'space-between' },
  resultsList: { padding: spacing.base },
  resultCount: { ...typography.bodySmall, color: colors.text.tertiary, marginBottom: spacing.base },
  productWrapper: { width: '48%', marginBottom: spacing.base },
});

export default SearchScreen;
