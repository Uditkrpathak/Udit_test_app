import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../constants/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const scale = (size) => (SCREEN_WIDTH / 375) * size;

const AddRecipeScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [cuisine, setCuisine] = useState('');
    const [image, setImage] = useState('');
    const [difficulty, setDifficulty] = useState('Medium');
    const [prepTime, setPrepTime] = useState('');
    const [cookTime, setCookTime] = useState('');
    const [servings, setServings] = useState('');
    const [calories, setCalories] = useState('');
    const [ingredient, setIngredient] = useState('');
    const [ingredients, setIngredients] = useState([]);
    const [instruction, setInstruction] = useState('');
    const [instructions, setInstructions] = useState([]);
    const [loading, setLoading] = useState(false);

    const addIngredient = () => {
        if (ingredient.trim()) {
            setIngredients([...ingredients, ingredient.trim()]);
            setIngredient('');
        }
    };

    const removeIngredient = (index) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    const addInstruction = () => {
        if (instruction.trim()) {
            setInstructions([...instructions, instruction.trim()]);
            setInstruction('');
        }
    };

    const removeInstruction = (index) => {
        setInstructions(instructions.filter((_, i) => i !== index));
    };

    const handleCreateRecipe = async () => {
        if (!name || !cuisine || !image || !prepTime || !cookTime || !servings || ingredients.length === 0 || instructions.length === 0) {
            Alert.alert('Error', 'Please fill all required fields and add at least one ingredient and instruction.');
            return;
        }

        try {
            setLoading(true);
            const recipeData = {
                name,
                cuisine,
                image,
                difficulty,
                prepTimeMinutes: parseInt(prepTime),
                cookTimeMinutes: parseInt(cookTime),
                servings: parseInt(servings),
                caloriesPerServing: parseInt(calories) || 0,
                ingredients,
                instructions
            };

            await api.post('/recipes', recipeData);
            Alert.alert('Success', 'Recipe created successfully!', [
                { text: 'OK', onPress: () => navigation.navigate('Home') }
            ]);
        } catch (error) {
            console.error('Error creating recipe:', error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to create recipe');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#223973" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add New Recipe</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Recipe Name *</Text>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="e.g. Italian Pasta"
                    />
                </View>

                <View style={[styles.row, { gap: 15 }]}>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Cuisine *</Text>
                        <TextInput
                            style={styles.input}
                            value={cuisine}
                            onChangeText={setCuisine}
                            placeholder="e.g. Italian"
                        />
                    </View>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Difficulty *</Text>
                        <View style={styles.difficultyRow}>
                            {['Easy', 'Medium', 'Hard'].map((diff) => (
                                <TouchableOpacity
                                    key={diff}
                                    style={[styles.diffChip, difficulty === diff && styles.activeDiffChip]}
                                    onPress={() => setDifficulty(diff)}
                                >
                                    <Text style={[styles.diffText, difficulty === diff && styles.activeDiffText]}>{diff}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Image URL *</Text>
                    <TextInput
                        style={styles.input}
                        value={image}
                        onChangeText={setImage}
                        placeholder="Paste image address"
                    />
                </View>

                <View style={[styles.row, { gap: 15 }]}>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Prep (min) *</Text>
                        <TextInput
                            style={styles.input}
                            value={prepTime}
                            onChangeText={setPrepTime}
                            keyboardType="numeric"
                            placeholder="15"
                        />
                    </View>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Cook (min) *</Text>
                        <TextInput
                            style={styles.input}
                            value={cookTime}
                            onChangeText={setCookTime}
                            keyboardType="numeric"
                            placeholder="30"
                        />
                    </View>
                </View>

                <View style={[styles.row, { gap: 15 }]}>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Servings *</Text>
                        <TextInput
                            style={styles.input}
                            value={servings}
                            onChangeText={setServings}
                            keyboardType="numeric"
                            placeholder="2"
                        />
                    </View>
                    <View style={[styles.formGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Calories</Text>
                        <TextInput
                            style={styles.input}
                            value={calories}
                            onChangeText={setCalories}
                            keyboardType="numeric"
                            placeholder="450"
                        />
                    </View>
                </View>

                {/* Ingredients Section */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Ingredients *</Text>
                    <View style={styles.inputAddRow}>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            value={ingredient}
                            onChangeText={setIngredient}
                            placeholder="Add ingredient..."
                        />
                        <TouchableOpacity style={styles.addButton} onPress={addIngredient}>
                            <Ionicons name="add" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <View style={styles.chipRow}>
                        {ingredients.map((item, index) => (
                            <View key={index} style={styles.itemChip}>
                                <Text style={styles.itemChipText}>{item}</Text>
                                <TouchableOpacity onPress={() => removeIngredient(index)}>
                                    <Ionicons name="close-circle" size={18} color="#999" />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Instructions Section */}
                <View style={styles.formGroup}>
                    <Text style={styles.label}>Instructions *</Text>
                    <View style={styles.inputAddRow}>
                        <TextInput
                            style={[styles.input, { flex: 1, height: scale(80) }]}
                            value={instruction}
                            onChangeText={setInstruction}
                            placeholder="Add step..."
                            multiline
                        />
                        <TouchableOpacity style={[styles.addButton, { height: scale(80) }]} onPress={addInstruction}>
                            <Ionicons name="add" size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    {instructions.map((item, index) => (
                        <View key={index} style={styles.stepItem}>
                            <Text style={styles.stepNum}>{index + 1}</Text>
                            <Text style={styles.stepContent}>{item}</Text>
                            <TouchableOpacity onPress={() => removeInstruction(index)}>
                                <Ionicons name="trash-outline" size={20} color="#EF4444" />
                            </TouchableOpacity>
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={handleCreateRecipe}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Create Recipe</Text>}
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
    backBtn: { padding: 5 },
    headerTitle: { fontSize: scale(18), fontWeight: 'bold', color: '#223973' },
    scrollContent: { padding: 20 },
    formGroup: { marginBottom: 20 },
    label: { fontSize: scale(14), fontWeight: 'bold', color: '#333', marginBottom: 8 },
    input: { backgroundColor: '#F8F9FB', borderRadius: 12, padding: 15, fontSize: scale(14), color: '#333', borderWidth: 1, borderColor: '#E9ECEF' },
    row: { flexDirection: 'row' },
    difficultyRow: { flexDirection: 'row', gap: 5 },
    diffChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: '#F3F4F6' },
    activeDiffChip: { backgroundColor: '#223973' },
    diffText: { fontSize: scale(11), color: '#666' },
    activeDiffText: { color: '#fff', fontWeight: 'bold' },
    inputAddRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
    addButton: { backgroundColor: '#223973', width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    itemChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F2F5', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 15, gap: 5 },
    itemChipText: { fontSize: scale(12), color: '#333' },
    stepItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FB', padding: 12, borderRadius: 12, marginBottom: 10, gap: 10 },
    stepNum: { fontSize: scale(14), fontWeight: 'bold', color: '#223973' },
    stepContent: { flex: 1, fontSize: scale(13), color: '#444' },
    submitBtn: { backgroundColor: '#223973', height: 60, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 20, elevation: 4 },
    submitBtnText: { color: '#fff', fontSize: scale(16), fontWeight: 'bold' }
});

export default AddRecipeScreen;
