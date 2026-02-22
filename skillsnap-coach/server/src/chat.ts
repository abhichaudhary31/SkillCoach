Assistant: \`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Chat error:', error);
    throw error;
  }
}
