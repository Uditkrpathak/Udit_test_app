import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Platform } from "react-native";
import api from "../constants/api";
import { useAuth } from "../hooks/useAuth";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive scaling helper
const scale = (size) => (SCREEN_WIDTH / 375) * size;
const spacing = {
  xs: scale(5),
  sm: scale(10),
  md: scale(15),
  lg: scale(20),
  xl: scale(25),
  xxl: scale(30),
};

const HomeScreen = ({ navigation }) => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [maxTime, setMaxTime] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const { logout, user } = useAuth();

  const cuisines = [
    {
      name: "Indian",
      image: "https://images.unsplash.com/photo-1585932231552-198170ef030e?q=80&w=200&auto=format&fit=crop",
    },
    {
      name: "Italian",
      image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?q=80&w=200&auto=format&fit=crop",
    },
    {
      name: "Chinese",
      image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?q=80&w=200&auto=format&fit=crop",
    },
    {
      name: "Mexican",
      image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=200&auto=format&fit=crop",
    },
  ];

  const chefs = [
    { name: "Esther T.", avatar: "https://i.pravatar.cc/150?u=esther" },
    { name: "Jenny M.", avatar: "https://i.pravatar.cc/150?u=jenny" },
    { name: "Jacob U.", avatar: "https://i.pravatar.cc/150?u=jacob" },
    { name: "Bessi K.", avatar: "https://i.pravatar.cc/150?u=bessi" },
  ];

  useEffect(() => {
    fetchRecipes();
    fetchFavorites();
  }, [search, selectedCuisine, selectedDifficulty, maxTime]);

  const fetchFavorites = async () => {
    try {
      const response = await api.get('/users/favorites');
      const favoritesData = response.data.data.recipes || response.data.data || [];
      setFavoriteIds((Array.isArray(favoritesData) ? favoritesData : []).map(f => f._id));
    } catch (error) {
      console.error('Error fetching favorites:', error);
    }
  };

  const toggleFavorite = async (recipeId) => {
    try {
      const isFav = favoriteIds.includes(recipeId);
      if (isFav) {
        await api.delete(`/users/favorites/${recipeId}`);
        setFavoriteIds(prev => prev.filter(id => id !== recipeId));
      } else {
        await api.post(`/users/favorites/${recipeId}`);
        setFavoriteIds(prev => [...prev, recipeId]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const params = { search: search };
      if (selectedCuisine !== "All") params.cuisine = selectedCuisine;
      if (selectedDifficulty !== "All") params.difficulty = selectedDifficulty;
      if (maxTime) params.maxTotalTime = maxTime;

      const response = await api.get("/recipes", { params });
      const recipeData = response.data.data?.recipes || response.data.data || [];
      setRecipes(Array.isArray(recipeData) ? recipeData : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderCategory = ({ item }) => (
    <TouchableOpacity
      style={[styles.categoryCard, selectedCuisine === item.name && { borderWidth: 2, borderColor: "#fff" }]}
      onPress={() => setSelectedCuisine(selectedCuisine === item.name ? "All" : item.name)}
    >
      <ImageBackground source={{ uri: item.image }} style={styles.categoryBg} imageStyle={{ borderRadius: 25 }}>
        <View
          style={[
            styles.categoryOverlay,
            selectedCuisine === item.name && { backgroundColor: "rgba(34, 57, 115, 0.6)" },
          ]}
        >
          <Text style={styles.categoryText}>{item.name}</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );

  const renderChef = ({ item }) => (
    <View style={styles.chefItem}>
      <Image source={{ uri: item.avatar }} style={styles.chefAvatar} />
      <Text style={styles.chefName}>{item.name}</Text>
    </View>
  );

  const renderRecipe = ({ item }) => (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={() => navigation.navigate("RecipeDetail", { id: item._id })}
    >
      <View style={styles.recipeImageContainer}>
        <Image source={{ uri: item.image || "https://via.placeholder.com/150" }} style={styles.recipeImage} />
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={12} color="#FFB800" />
          <Text style={styles.ratingText}>{item.rating?.toFixed(1) || "0.0"} ({item.reviewCount || 0} Review)</Text>
        </View>
        <TouchableOpacity style={styles.favButton} onPress={() => toggleFavorite(item._id)}>
          <Ionicons
            name={favoriteIds.includes(item._id) ? "heart" : "heart-outline"}
            size={20}
            color={favoriteIds.includes(item._id) ? "#F2542D" : "#223973"}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.recipeInfo}>
        <Text style={styles.recipeTitle}>{item.name}</Text>
        <View style={styles.recipeMeta}>
          <Ionicons name="time-outline" size={14} color="#999" />
          <Text style={styles.metaText}>{item.prepTimeMinutes + item.cookTimeMinutes} min</Text>
          <View style={styles.dot} />
          <Text style={styles.metaText}>{item.difficulty}</Text>
          <View style={styles.dot} />
          <Text style={styles.metaText} numberOfLines={1}>{item.cuisine}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#223973" />

      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerUser}>
            <Image source={{ uri: "https://i.pravatar.cc/100?u=jenny" }} style={styles.userAvatar} />
            <View style={styles.userInfo}>
              <Text style={styles.greeting}>Hello, {user?.name || "Chef"}!</Text>
              <Text style={styles.subGreeting}>Perfect day to cook something new</Text>
            </View>
          </View>
          <View style={styles.headerRightButtons}>
            <TouchableOpacity style={styles.notifButton}>
              <Ionicons name="notifications-outline" size={24} color="#fff" />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.notifButton, { marginLeft: 10 }]}
              onPress={logout}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="log-out-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="#999" />
            <TextInput
              placeholder="Search Any Recipe..."
              placeholderTextColor="#999"
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilterModal(true)}>
            <Ionicons name="options-outline" size={20} color="#223973" />
            {(selectedDifficulty !== "All" || maxTime) && <View style={styles.filterDot} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowFilterModal(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Recipes</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>Difficulty</Text>
            <View style={styles.filterRow}>
              {["All", "Easy", "Medium", "Hard"].map((diff) => (
                <TouchableOpacity
                  key={diff}
                  style={[
                    styles.filterChip,
                    selectedDifficulty === diff && styles.activeFilterChip,
                  ]}
                  onPress={() => setSelectedDifficulty(diff)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedDifficulty === diff && styles.activeFilterChipText,
                    ]}
                  >
                    {diff}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterLabel}>Cooking Time</Text>
            <View style={styles.filterRow}>
              {[
                { label: "All", value: null },
                { label: "< 15m", value: 15 },
                { label: "< 30m", value: 30 },
                { label: "< 60m", value: 60 },
              ].map((time) => (
                <TouchableOpacity
                  key={time.label}
                  style={[
                    styles.filterChip,
                    maxTime === time.value && styles.activeFilterChip,
                  ]}
                  onPress={() => setMaxTime(time.value)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      maxTime === time.value && styles.activeFilterChipText,
                    ]}
                  >
                    {time.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => {
                  setSelectedDifficulty("All");
                  setMaxTime(null);
                  setShowFilterModal(false);
                }}
              >
                <Text style={styles.resetBtnText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => setShowFilterModal(false)}
              >
                <Text style={styles.applyBtnText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Featured Banner */}
        <View style={styles.section}>
          <ImageBackground
            source={{ uri: "https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=800" }}
            style={styles.banner}
            imageStyle={{ borderRadius: 25 }}
          >
            <View style={styles.bannerOverlay}>
              <Text style={styles.bannerSubtitle}>Chef's Pick</Text>
              <Text style={styles.bannerTitle}>Spicy Garlic Shrimp</Text>
              <TouchableOpacity style={styles.checkNowBtn}>
                <Text style={styles.checkNowText}>Check Now</Text>
              </TouchableOpacity>
            </View>
          </ImageBackground>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={cuisines}
            keyExtractor={(item) => item.name}
            renderItem={renderCategory}
            contentContainerStyle={styles.categoryList}
          />
        </View>

        {/* Popular Recipes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Popular Recipes</Text>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {loading ? <ActivityIndicator color="#223973" style={{ marginVertical: 20 }} /> : (
            <FlatList
              data={recipes}
              keyExtractor={(item) => item._id}
              renderItem={renderRecipe}
              scrollEnabled={false}
            />
          )}
        </View>

        {/* Top Chefs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Chefs</Text>
            <TouchableOpacity style={styles.seeAllBtn}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={chefs}
            keyExtractor={(item) => item.name}
            renderItem={renderChef}
            contentContainerStyle={styles.chefList}
          />
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Home")}>
          <Ionicons name="home" size={24} color="#223973" />
          <Text style={[styles.navText, { color: "#223973" }]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Discover")}>
          <Ionicons name="compass-outline" size={24} color="#999" />
          <Text style={styles.navText}>Discover</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.addNavBtn}
          onPress={() => navigation.navigate("AddRecipe")}
        >
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Favorites")}>
          <Ionicons name="heart-outline" size={24} color="#999" />
          <Text style={styles.navText}>Favourite</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate("Profile")}>
          <Ionicons name="person-outline" size={24} color="#999" />
          <Text style={styles.navText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    backgroundColor: "#223973",
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg },
  headerUser: { flexDirection: "row", alignItems: "center" },
  userAvatar: { width: scale(45), height: scale(45), borderRadius: scale(22.5), borderWidth: 2, borderColor: "#fff" },
  userInfo: { marginLeft: spacing.sm },
  greeting: { color: "#fff", fontSize: scale(16), fontWeight: "bold" },
  subGreeting: { color: "rgba(255,255,255,0.7)", fontSize: scale(12) },
  headerRightButtons: { flexDirection: "row", alignItems: "center" },
  notifButton: {
    width: scale(40),
    height: scale(40),
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  notifBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    backgroundColor: "#FF6B35",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#223973",
  },
  searchContainer: { flexDirection: "row", gap: spacing.sm },
  searchBox: {
    flex: 1,
    height: scale(50),
    backgroundColor: "#fff",
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, marginLeft: spacing.sm, fontSize: scale(14), color: "#333" },
  filterButton: {
    width: scale(50),
    height: scale(50),
    backgroundColor: "#fff",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  filterDot: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    backgroundColor: "#FF6B35",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#fff",
  },
  scrollContent: { paddingBottom: 100 },
  section: { marginTop: spacing.xl, paddingHorizontal: spacing.lg },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: scale(18), fontWeight: "bold", color: "#223973" },
  seeAllBtn: { backgroundColor: "#F0F2F5", paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: 20 },
  seeAllText: { fontSize: scale(12), color: "#223973", fontWeight: "bold" },
  banner: { height: scale(150), width: "100%", marginBottom: spacing.sm },
  bannerOverlay: {
    flex: 1,
    backgroundColor: "rgba(34, 57, 115, 0.45)",
    borderRadius: 25,
    padding: spacing.lg,
    justifyContent: "center",
  },
  bannerSubtitle: { color: "#fff", fontSize: scale(13), fontWeight: "500", opacity: 0.9 },
  bannerTitle: { color: "#fff", fontSize: scale(20), fontWeight: "bold", marginVertical: spacing.xs },
  checkNowBtn: {
    backgroundColor: "#FF6B35",
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    borderRadius: 15,
    alignSelf: "flex-start",
    elevation: 4,
  },
  checkNowText: { color: "#fff", fontSize: scale(13), fontWeight: "bold" },
  categoryList: { gap: spacing.sm, paddingRight: spacing.lg },
  categoryCard: { width: SCREEN_WIDTH * 0.28, height: scale(45) },
  categoryBg: { width: "100%", height: "100%" },
  categoryOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryText: { color: "#fff", fontWeight: "bold", fontSize: scale(11) },
  recipeCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    marginBottom: spacing.lg,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    overflow: "hidden",
  },
  recipeImageContainer: { position: "relative" },
  recipeImage: { width: "100%", height: SCREEN_WIDTH * 0.5 },
  ratingBadge: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: { fontSize: scale(10), fontWeight: "bold", color: "#333" },
  favButton: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: scale(32),
    height: scale(32),
    backgroundColor: "#fff",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  recipeInfo: { padding: spacing.md },
  recipeTitle: { fontSize: scale(15), fontWeight: "bold", color: "#223973", marginBottom: spacing.xs },
  recipeMeta: { flexDirection: "row", alignItems: "center" },
  metaText: { fontSize: scale(11), color: "#999", marginLeft: 4 },
  dot: { width: 3, height: 3, backgroundColor: "#999", borderRadius: 1.5, marginHorizontal: spacing.sm },
  chefList: { gap: spacing.xl },
  chefItem: { alignItems: "center" },
  chefAvatar: { width: scale(60), height: scale(60), borderRadius: scale(30), marginBottom: spacing.sm },
  chefName: { fontSize: scale(11), color: "#333", fontWeight: "500" },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: scale(70),
    backgroundColor: "#fff",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingBottom: Platform.OS === "ios" ? 20 : 10,
  },
  navItem: { alignItems: "center", flex: 1 },
  navText: { fontSize: scale(10), color: "#999", marginTop: 4 },
  addNavBtn: {
    width: scale(56),
    height: scale(56),
    backgroundColor: '#223973',
    borderRadius: 28,
    marginTop: -scale(40),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#223973',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8
  },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: spacing.xl,
    minHeight: SCREEN_HEIGHT * 0.4,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xl,
  },
  modalTitle: { fontSize: scale(20), fontWeight: "bold", color: "#223973" },
  filterLabel: {
    fontSize: scale(14),
    fontWeight: "bold",
    color: "#333",
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.xl },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    backgroundColor: "#F0F2F5",
    borderWhidth: 1,
    borderColor: "#E9ECEF",
  },
  activeFilterChip: { backgroundColor: "#223973" },
  filterChipText: { fontSize: scale(12), color: "#666", fontWeight: "500" },
  activeFilterChipText: { color: "#fff" },
  modalActions: { flexDirection: "row", gap: spacing.md, marginTop: spacing.lg },
  resetBtn: {
    flex: 1,
    height: scale(50),
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#223973",
  },
  resetBtnText: { color: "#223973", fontSize: scale(14), fontWeight: "bold" },
  applyBtn: {
    flex: 2,
    height: scale(50),
    borderRadius: 15,
    backgroundColor: "#223973",
    justifyContent: "center",
    alignItems: "center",
  },
  applyBtnText: { color: "#fff", fontSize: scale(14), fontWeight: "bold" },
});

export default HomeScreen;
