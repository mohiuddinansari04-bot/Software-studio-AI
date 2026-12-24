import React, { useState } from "react";
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { WebView } from "react-native-webview";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { API_BASE_URL } from "./src/config";

type Project = { projectName: string; description: string; html: string; model?: string };

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function generate() {
    if (prompt.trim().length < 12) {
      Alert.alert("Add more detail", "Please describe the software in at least 12 characters.");
      return;
    }
    if (API_BASE_URL.includes("YOUR-DEPLOYED")) {
      Alert.alert("Backend not configured", "Set API_BASE_URL in src/config.ts to your deployed web backend.");
      return;
    }
    setBusy(true); setError(""); setProject(null);
    try {
      const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/api/generate`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), plan: "free" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Generation failed.");
      setProject(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to connect to the AI service.");
    } finally { setBusy(false); }
  }

  async function exportHtml() {
    if (!project) return;
    try {
      const base = FileSystem.cacheDirectory;
      if (!base) throw new Error("File storage is unavailable on this device.");
      const file = `${base}${project.projectName.replace(/[^a-z0-9-_]/gi, "-") || "project"}.html`;
      await FileSystem.writeAsStringAsync(file, project.html);
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file, { mimeType: "text/html", dialogTitle: "Export generated project" });
      else await Share.share({ message: file });
    } catch (e) {
      Alert.alert("Export failed", e instanceof Error ? e.message : "Could not export this project.");
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}><View style={styles.logo}><Text style={styles.logoText}>S</Text></View><View><Text style={styles.brand}>Software Studio AI</Text><Text style={styles.tagline}>Your idea. Your software.</Text></View></View>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>AI SOFTWARE BUILDER</Text>
          <Text style={styles.title}>What would you like to build?</Text>
          <Text style={styles.subtitle}>Describe your app or website in everyday language.</Text>
          <TextInput multiline value={prompt} onChangeText={setPrompt} placeholder="Example: Create a school management system with attendance, fees, exams and teacher accounts..." placeholderTextColor="#829087" style={styles.input} />
          <TouchableOpacity style={[styles.button, busy && styles.disabled]} onPress={generate} disabled={busy}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>✦  Generate software</Text>}
          </TouchableOpacity>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {busy ? <View style={styles.loading}><ActivityIndicator color="#176b49"/><Text style={styles.muted}>AI is creating your prototype...</Text></View> : null}
        {project ? <>
          <View style={styles.projectHead}><Text style={styles.projectTitle}>{project.projectName}</Text><Text style={styles.muted}>{project.description}</Text><TouchableOpacity onPress={exportHtml} style={styles.export}><Text style={styles.exportText}>↓  Export HTML</Text></TouchableOpacity></View>
          <View style={styles.previewHeader}><Text style={styles.previewLabel}>LIVE PREVIEW · SANDBOXED</Text></View>
          <View style={styles.webview}><WebView source={{ html: project.html }} originWhitelist={["about:blank", "data:"]} javaScriptEnabled domStorageEnabled={false} setSupportMultipleWindows={false} /></View>
          <Text style={styles.disclaimer}>Prototype only. Review generated code before using real data.</Text>
        </> : <View style={styles.empty}><Text style={styles.emptyIcon}>✧</Text><Text style={styles.emptyTitle}>Your workspace is ready</Text><Text style={styles.muted}>Generate a project to see its preview and export the HTML source.</Text></View>}
        <Text style={styles.footer}>SOFTWARE STUDIO AI · VERSION 2.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:"#f4f7f5"},container:{padding:18,paddingBottom:40},
 header:{flexDirection:"row",alignItems:"center",gap:11,marginBottom:23,marginTop:8},
 logo:{width:42,height:42,borderRadius:12,backgroundColor:"#176b49",alignItems:"center",justifyContent:"center"},
 logoText:{color:"#fff",fontSize:23,fontWeight:"800"},brand:{fontSize:17,fontWeight:"800",color:"#17241e"},tagline:{fontSize:11,color:"#748178"},
 hero:{backgroundColor:"#143e2d",borderRadius:18,padding:19},
 eyebrow:{color:"#9bdfb7",fontSize:10,fontWeight:"800",letterSpacing:1.4},
 title:{color:"#fff",fontSize:25,fontWeight:"800",marginTop:10},
 subtitle:{color:"#d0e5d8",fontSize:12,lineHeight:18,marginTop:6,marginBottom:15},
 input:{backgroundColor:"#fff",borderRadius:11,minHeight:125,padding:13,textAlignVertical:"top",fontSize:13,color:"#17241e"},
 button:{backgroundColor:"#279363",padding:14,borderRadius:10,alignItems:"center",marginTop:12},
 buttonText:{color:"#fff",fontSize:14,fontWeight:"800"},disabled:{opacity:.6},
 error:{color:"#a3382c",backgroundColor:"#ffefec",padding:12,borderRadius:9,marginTop:14,fontSize:12},
 loading:{alignItems:"center",padding:25,gap:9},
 projectHead:{backgroundColor:"#fff",padding:16,borderRadius:13,marginTop:18,borderWidth:1,borderColor:"#e1e9e4"},
 projectTitle:{fontSize:19,fontWeight:"800",color:"#17241e",marginBottom:5},
 muted:{fontSize:12,color:"#718078",lineHeight:18},
 export:{backgroundColor:"#176b49",padding:11,borderRadius:9,alignSelf:"flex-start",marginTop:13},
 exportText:{color:"#fff",fontWeight:"700",fontSize:12},
 previewHeader:{backgroundColor:"#e7f2eb",padding:10,marginTop:12,borderTopLeftRadius:10,borderTopRightRadius:10},
 previewLabel:{fontSize:9,color:"#176b49",fontWeight:"800",letterSpacing:1},
 webview:{height:560,backgroundColor:"#fff",overflow:"hidden",borderBottomLeftRadius:10,borderBottomRightRadius:10},
 disclaimer:{fontSize:10,color:"#87938b",marginTop:8},
 empty:{backgroundColor:"#fff",borderWidth:1,borderColor:"#dce7df",borderStyle:"dashed",borderRadius:13,padding:28,alignItems:"center",marginTop:20},
 emptyIcon:{fontSize:29,color:"#218052"},emptyTitle:{fontSize:15,fontWeight:"800",marginTop:8,marginBottom:5,color:"#17241e"},
 footer:{textAlign:"center",fontSize:9,color:"#9aa69e",letterSpacing:1.1,marginTop:28}
});
