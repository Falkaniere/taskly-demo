#!/bin/bash
# Script para criar e subir o taskly-demo no GitHub
# Execute uma vez após clonar/copiar o projeto

REPO="taskly-demo"
USER="Falkaniere"  # seu usuário do GitHub

echo "🚀 Subindo $REPO para github.com/$USER/$REPO"
echo ""
echo "Passo 1: crie o repositório em https://github.com/new"
echo "  - Name: $REPO"
echo "  - Visibility: Public"
echo "  - NÃO inicialize com README (já temos um)"
echo ""
read -p "Pressione Enter quando o repositório estiver criado..."

# Adiciona o remote e sobe os dois branches
git remote add origin https://github.com/$USER/$REPO.git

git push -u origin main
git push -u origin fix/performance

echo ""
echo "✅ Pronto! Repositório disponível em:"
echo "   https://github.com/$USER/$REPO"
echo ""
echo "Branches:"
echo "   main           → versão COM os erros (use na demo)"
echo "   fix/performance → versão CORRIGIDA (mude após mostrar o Profiler)"
echo ""
echo "Comando para alternar durante a talk:"
echo "   git checkout fix/performance"
