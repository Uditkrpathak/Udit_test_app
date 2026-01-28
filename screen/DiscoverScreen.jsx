import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    ScrollView,
    Dimensions,
    SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../constants/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const DiscoverScreen = ({ navigation }) => {
    const [categories, setCategories] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState(null);

    const mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

    useEffect(() => {
        fetchCuisines();
    }, []);

    const fetchCuisines = async () => {
        try {
            const response = await api.get('/recipes/cuisines');
            setCategories(response.data.data);
            if (response.data.data.length > 0) {
                fetchRecipesByCategory(response.data.data[0]);
            }
        } catch (error) {
            console.error('Error fetching cuisines:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecipesByCategory = async (cuisine) => {
        try {
            setLoading(true);
            setSelectedCategory(cuisine);
            const response = await api.get(`/recipes/cuisine/${cuisine}`);
            setRecipes(response.data.data.recipes || []);
        } catch (error) {
            console.error('Error fetching recipes:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchRecipesByMeal = async (meal) => {
        try {
            setLoading(true);
            setSelectedCategory(meal);
            const response = await api.get(`/recipes/meal/${meal}`);
            setRecipes(response.data.data.recipes || []);
        } catch (error) {
            console.error('Error fetching recipes:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderRecipeItem = ({ item }) => (
        <TouchableOpacity
            style={styles.recipeCard}
            onPress={() => navigation.navigate('RecipeDetail', { id: item._id })}
        >
            <Image source={{ uri: item.image }} style={styles.recipeImage} />
            <View style={styles.recipeOverlay}>
                <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#FFB800" />
                    <Text style={styles.ratingText}>{item.rating?.toFixed(1)}</Text>
                </View>
                <Text style={styles.recipeTitle} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.recipeMeta}>{item.prepTimeMinutes + item.cookTimeMinutes} min • {item.difficulty}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Ionicons name="arrow-back" size={24} color="#223973" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Discover</Text>
                    <View style={{ width: 40 }} />
                </View>
                <Text style={styles.headerSubtitle}>Find the best recipes for your next meal</Text>
            </View>

            <View style={styles.filterSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
                    {/* Cuisines */}
                    {categories.map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[styles.filterChip, selectedCategory === item && styles.activeFilterChip]}
                            onPress={() => fetchRecipesByCategory(item)}
                        >
                            <Text style={[styles.filterText, selectedCategory === item && styles.activeFilterText]}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                    {/* Meal Types */}
                    {mealTypes.map((item) => (
                        <TouchableOpacity
                            key={item}
                            style={[styles.filterChip, selectedCategory === item && styles.activeFilterChip]}
                            onPress={() => fetchRecipesByMeal(item)}
                        >
                            <Text style={[styles.filterText, selectedCategory === item && styles.activeFilterText]}>{item}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#223973" />
                </View>
            ) : recipes.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="search-outline" size={80} color="#E0E7FF" />
                    <Text style={styles.emptyText}>No recipes found in this category</Text>
                </View>
            ) : (
                <FlatList
                    data={recipes}
                    keyExtractor={(item) => item._id}
                    renderItem={renderRecipeItem}
                    numColumns={2}
                    contentContainerStyle={styles.recipeList}
                    columnWrapperStyle={styles.columnWrapper}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { padding: 20, paddingTop: 10 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 },
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
    headerTitle: { fontSize: scale(28), fontWeight: 'bold', color: '#223973' },
    headerSubtitle: { fontSize: scale(14), color: '#999', marginLeft: 0 },
    filterSection: { marginBottom: 15 },
    filterList: { paddingHorizontal: 25, gap: 10 },
    filterChip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB'
    },
    activeFilterChip: { backgroundColor: '#223973', borderColor: '#223973' },
    filterText: { fontSize: scale(13), color: '#4B5563', fontWeight: '500' },
    activeFilterText: { color: '#fff' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: scale(16), color: '#999', marginTop: 15 },
    recipeList: { paddingHorizontal: 20, paddingBottom: 100 },
    columnWrapper: { justifyContent: 'space-between' },
    recipeCard: {
        width: (SCREEN_WIDTH - 60) / 2,
        height: scale(220),
        borderRadius: 24,
        marginBottom: 20,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0'
    },
    recipeImage: { width: '100%', height: '100%' },
    recipeOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        padding: 12,
        height: '60%',
        justifyContent: 'flex-end'
    },
    ratingBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3
    },
    ratingText: { fontSize: scale(11), fontWeight: 'bold', color: '#333' },
    recipeTitle: { color: '#fff', fontSize: scale(14), fontWeight: 'bold', marginBottom: 5 },
    recipeMeta: { color: 'rgba(255,255,255,0.8)', fontSize: scale(10) }
});

export default DiscoverScreen;
